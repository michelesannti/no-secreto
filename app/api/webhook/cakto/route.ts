import { NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const ALIAS_EMAIL_CREATOR: Record<string, string> = {
  "contato.alinerolnik@gmail.com": "aline_rolnik@icloud.com",
  "admelevem@gmail.com": "rodriguestalia337@gmail.com",
};

async function findAuthUserIdByEmail(email: string): Promise<string | undefined> {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw error;
    }

    const found = data.users.find(
      (u) => u.email?.trim().toLowerCase() === email
    );
    if (found?.id) {
      return found.id;
    }

    if (data.users.length < perPage) {
      return undefined;
    }
    page += 1;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    console.log("📩 Webhook recebido da Cakto:", JSON.stringify(body, null, 2));

    const event = body?.event;
    const email = body?.data?.customer?.email?.trim().toLowerCase();
    const name = body?.data?.customer?.name;
    const affiliateEmail =
      typeof body?.data?.affiliate === "string"
        ? body.data.affiliate.trim().toLowerCase()
        : null;

    if (!email) {
      console.error("❌ Email não encontrado no webhook");
      return NextResponse.json(
        { error: "Email não encontrado" },
        { status: 400 }
      );
    }

    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id, ativo, acesso, creator_origem")
      .eq("email", email)
      .maybeSingle();

    const isRefundOrChargeback = event === "refund" || event === "chargeback";
    const isCancelEvent = event === "subscription_canceled";
    const isLateEvent = event === "subscription_late";

    if (isRefundOrChargeback || isCancelEvent || isLateEvent) {
      if (existingProfile?.acesso === "GRATUITO") {
        console.log(`🛡️ Evento ${event} ignorado pois o acesso é GRATUITO: ${email}`);
        return NextResponse.json({
          success: true,
          message: "Acesso mantido por ser conta GRATUITO",
        });
      }

      if (!existingProfile?.id) {
        console.warn(`⚠️ Evento ${event} recebido para email sem profile em profiles: ${email}`);
        return NextResponse.json({ success: true });
      }

      if (isLateEvent) {
        if (existingProfile.acesso === "CANCELADO" || existingProfile.acesso === "REEMBOLSO") {
          console.log(`ℹ️ Evento subscription_late ignorado pois perfil já está ${existingProfile.acesso}: ${email}`);
          return NextResponse.json({ success: true });
        }

        const { error } = await supabase
          .from("profiles")
          .update({
            ativo: false,
            acesso: "ATRASADO",
          })
          .eq("email", email);

        if (error) {
          console.error("❌ Erro ao suspender acesso por atraso no Supabase:", error);
          return NextResponse.json(
            { error: "Erro ao atualizar perfil" },
            { status: 500 }
          );
        }

        console.log(`⏳ Acesso suspenso (ativo=false, acesso=ATRASADO) para: ${email}`);
        return NextResponse.json({ success: true });
      }

      const novoStatusAcesso = isRefundOrChargeback ? "REEMBOLSO" : "CANCELADO";

      const { error } = await supabase
        .from("profiles")
        .update({
          ativo: false,
          acesso: novoStatusAcesso,
        })
        .eq("email", email);

      if (error) {
        console.error("❌ Erro ao inativar usuário no Supabase:", error);
        return NextResponse.json(
          { error: "Erro ao atualizar perfil" },
          { status: 500 }
        );
      }

      console.log(`🚫 Acesso inativado (${novoStatusAcesso}) para: ${email}`);
      return NextResponse.json({ success: true });
    }

    const isNewPurchase =
      event === "purchase_approved" || event === "subscription_created";

    const isRenewalOrResume =
      event === "subscription_renewed" ||
      event === "subscription_resumed" ||
      event === "subscription_late_recovered";

    if (!isNewPurchase && !isRenewalOrResume) {
      console.log("ℹ️ Evento da Cakto não mapeado ou ignorado:", event);
      return NextResponse.json({ success: true });
    }

    const emailBuscaCreator =
      affiliateEmail && ALIAS_EMAIL_CREATOR[affiliateEmail]
        ? ALIAS_EMAIL_CREATOR[affiliateEmail]
        : affiliateEmail;

    let creatorOrigem: string | null = null;
    if (emailBuscaCreator) {
      const { data: creator, error: creatorError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", emailBuscaCreator)
        .eq("creator", true)
        .maybeSingle();

      if (creatorError) {
        console.error("⚠️ Erro ao buscar creator de origem:", creatorError);
      } else if (creator?.id) {
        creatorOrigem = creator.id;
      } else {
        console.warn(`⚠️ Afiliada ${emailBuscaCreator} não encontrada com creator=true em profiles`);
      }
    }

    // Caminho 1: Renovação, recuperação ou reativação — só atualiza quem já existe
    if (isRenewalOrResume) {
      if (!existingProfile?.id) {
        console.warn(`⚠️ Evento ${event} recebido sem profile existente para: ${email}`);
        return NextResponse.json({ success: true });
      }

      const finalCreatorOrigem = existingProfile.creator_origem || creatorOrigem;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          nome: name || undefined,
          ativo: true,
          acesso: "PAGO",
          creator_origem: finalCreatorOrigem,
        })
        .eq("id", existingProfile.id);

      if (updateError) {
        console.error("❌ Erro ao reativar perfil na tabela profiles:", updateError);
        return NextResponse.json(
          { error: "Erro ao atualizar perfil" },
          { status: 500 }
        );
      }

      console.log(`🔄 Renovação/Recuperação/Reativação concluída (sem gerar novo token) para: ${email}`);
      return NextResponse.json({ success: true });
    }

    // Caminho 2: Compra nova / assinatura criada — busca ou cria usuário no Auth com fallback de corrida
    let userId = existingProfile?.id;

    if (!userId) {
      try {
        userId = await findAuthUserIdByEmail(email);
      } catch (listError) {
        console.error("❌ Erro ao listar usuários no Supabase Auth:", listError);
        return NextResponse.json(
          { error: "Erro ao buscar usuário" },
          { status: 500 }
        );
      }
    }

    if (!userId) {
      const { data: userData, error: createError } = await supabase.auth.admin.createUser({
        email,
        email_confirm: true,
      });

      if (createError || !userData?.user?.id) {
        console.warn("⚠️ Falha inicial ao criar usuário no Auth, tentando rebuscar por corrida:", createError);
        try {
          userId = await findAuthUserIdByEmail(email);
        } catch (retryErr) {
          console.error("❌ Erro no fallback ao buscar usuário no Auth:", retryErr);
        }

        if (!userId) {
          console.error("❌ Erro ao criar usuário no Auth:", createError);
          return NextResponse.json(
            { error: "Erro ao criar usuário" },
            { status: 500 }
          );
        }
        console.log("♻️ Usuário recuperado após corrida no Auth:", userId);
      } else {
        userId = userData.user.id;
        console.log("✅ Usuário criado no Auth:", userId);
      }
    }

    const jaEstavaPagoAtivo =
      Boolean(existingProfile?.id) &&
      existingProfile?.acesso === "PAGO" &&
      existingProfile?.ativo === true;

    const finalCreatorOrigem = existingProfile?.creator_origem || creatorOrigem;

    const { error: upsertError } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        email,
        nome: name || null,
        ativo: true,
        acesso: "PAGO",
        creator_origem: finalCreatorOrigem,
      });

    if (upsertError) {
      console.error("❌ Erro ao atualizar perfil na tabela profiles:", upsertError);
      return NextResponse.json(
        { error: "Erro ao salvar profile" },
        { status: 500 }
      );
    }

    if (!jaEstavaPagoAtivo) {
      try {
        const rawToken = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(rawToken).digest("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

        await supabase
          .from("first_access_tokens")
          .update({ used_at: new Date().toISOString() })
          .eq("user_id", userId)
          .is("used_at", null);

        await supabase
          .from("first_access_tokens")
          .insert({
            user_id: userId,
            token_hash: tokenHash,
            expires_at: expiresAt,
          });

        console.log("🔑 Token de primeiro acesso gerado com sucesso para:", email);
      } catch (tokenErr) {
        console.error("⚠️ Erro ao gerar token de primeiro acesso:", tokenErr);
      }
    } else {
      console.log(`ℹ️ Evento ${event} recebido para perfil já ativo/PAGO (sem duplicar token): ${email}`);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ Erro interno no processamento do webhook:", err);
    return NextResponse.json(
      { error: "Erro interno" },
      { status: 500 }
    );
  }
}