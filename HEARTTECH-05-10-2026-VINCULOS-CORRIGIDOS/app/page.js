"use client";

import Link from "next/link";
import HeartTechLogo from "./components/HeartTechLogo";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.pageWrapper}>
      {/* TOP HEADER INSTITUCIONAL */}
      <div className={styles.topBar}>
        <div className={styles.topBarContainer}>
          <div className={styles.topBarItem}>
            <span>🤝</span>
            <span>
              Heart Tech • Tecnologia Assistiva, Acessibilidade e Cuidado para Pessoas com Necessidades Especiais
            </span>
          </div>
          <div className={styles.topBarItem}>
            <span>contato@hearttech.com.br</span>
          </div>
        </div>
      </div>

      {/* NAVBAR */}
      <nav className={styles.navbar}>
        <div className={styles.navContainer}>
          <Link href="/" className={styles.navBrand}>
            <HeartTechLogo size={40} />
            <div className={styles.navBrandTitle}>
              <span className={styles.brandMainText}>Heart Tech</span>
              <span className={styles.brandSubText}>Inclusão & Autonomia</span>
            </div>
          </Link>

          <div className={styles.navActions}>
            <Link href="/auth?mode=login" className={styles.loginBtn}>
              Entrar
            </Link>
            <Link href="/auth?mode=cadastro" className={styles.registerBtn}>
              Cadastrar
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO ACESSÍVEL & INCLUSIVO */}
      <main className={styles.heroSection}>
        <div className={styles.heroBadge}>
          <span>✨</span>
          <span>Tecnologia Assistiva, Autonomia e Acolhimento</span>
        </div>

        <h1 className={styles.heroTitle}>
          Cuidado e autonomia para pessoas com{" "}
          <span className={styles.heroTitleHighlight}>Necessidades Especiais</span>
        </h1>

        <p className={styles.heroSubtitle}>
          Uma plataforma acessível e humanizada para apoiar a rotina diária, o bem-estar, a comunicação e a segurança entre assistidos, familiares e cuidadores — respeitando necessidades motoras, visuais, auditivas, cognitivas e neurodivergentes.
        </p>

        <div className={styles.heroCategories} aria-label="Áreas de apoio">
          <span className={styles.heroChip}>♿ Mobilidade & Segurança</span>
          <span className={styles.heroChip}>🗣️ Comunicação & Rotina</span>
          <span className={styles.heroChip}>👁️ Acessibilidade Visual</span>
          <span className={styles.heroChip}>🧠 Apoio Cognitivo & Neurodiversidade</span>
        </div>

        <div className={styles.heroActions}>
          <Link href="/auth?mode=login" className="btn-primary" style={{ padding: "14px 28px" }}>
            <span>Acessar Minha Área</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </Link>

          <Link href="/auth?mode=cadastro" className="btn-accent-yellow" style={{ padding: "14px 28px" }}>
            <span>Fazer Cadastro Gratuito</span>
          </Link>
        </div>
      </main>

      {/* 3 CARDS DE CUIDADO INTEGRAL */}
      <section className={styles.section}>
        <div className={styles.featuresGrid}>
          {/* Card 1: Teal */}
          <div className={styles.featureCard}>
            <div className={styles.topAccentBlue}></div>
            <div className={`${styles.featureIconBox} ${styles.iconBlue}`}>🌟</div>
            <h3>Área do Assistido</h3>
            <p>
              Interface de alto contraste com botões amplos, checklist de rotina guiada, registro rápido de bem-estar e acesso imediato a pausa respiratória ou pedido de ajuda.
            </p>
          </div>

          {/* Card 2: Âmbar Terracota */}
          <div className={styles.featureCard}>
            <div className={styles.topAccentYellow}></div>
            <div className={`${styles.featureIconBox} ${styles.iconYellow}`}>📋</div>
            <h3>Área do Acompanhante</h3>
            <p>
              Gestão personalizada de rotinas e metas, acompanhamento de localização com cerca virtual segura em tempo real, mensagens diretas e canal de emergência.
            </p>
          </div>

          {/* Card 3: Verde Esmeralda */}
          <div className={styles.featureCard}>
            <div className={styles.topAccentGreen}></div>
            <div className={`${styles.featureIconBox} ${styles.iconGreen}`}>🤝</div>
            <h3>Inclusão Universal</h3>
            <p>
              Desenvolvida para atender múltiplas necessidades — deficiências físicas, sensoriais, intelectuais ou neurodivergências — com privacidade e controle por perfil.
            </p>
          </div>
        </div>

        {/* BANNER INCLUSIVO */}
        <div className={styles.infoBanner}>
          <h2>Tecnologia pensada para cada pessoa, no seu ritmo</h2>
          <p>
            Conecte assistidos, familiares, cuidadores e profissionais em um ambiente único, seguro e fácil de usar em qualquer dispositivo.
          </p>
          <Link
            href="/auth?mode=cadastro"
            className="btn-secondary"
            style={{ background: "#ffffff", borderColor: "#ffffff" }}
          >
            Começar Agora
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerContainer}>
          <div>
            💚 <strong>Heart Tech</strong> • Tecnologia assistiva, acolhimento e autonomia para pessoas com necessidades especiais, famílias e cuidadores.
          </div>
          <ul className={styles.footerLinks}>
            <li>
              <Link href="/auth?mode=login">Entrar</Link>
            </li>
            <li>
              <Link href="/auth?mode=cadastro">Cadastrar</Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
