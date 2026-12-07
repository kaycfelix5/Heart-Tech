"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./landing.module.css";
import dynamic from "next/dynamic";
import HeartTechLogo from "../components/HeartTechLogo";
import Toast from "../components/landing/Toast";
import BreathingExercise from "../components/landing/BreathingExercise";
import AdminPanel from "../components/landing/AdminPanel";
import { calcularDistanciaMetros } from "../lib/geo";


const MapaLocalizacao = dynamic(
  () => import("../components/MapaLocalizacao"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: 380,
          width: "100%",
          borderRadius: 16,
          background: "#f1f5f9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
          fontWeight: 700,
        }}
      >
        🗺️ Carregando mapa...
      </div>
    ),
  }
);

/* ================================================================ */
/* HELPERS DE PERSISTÊNCIA (localStorage)                           */
/* ================================================================ */
const FAKE_NAMES = [
  "Lucas Silveira",
  "Sofia Mendes",
  "Gabriel Ramos",
  "Beatriz Lima",
  "Patrícia Mendes",
  "Admin",
  "Administrador Geral",
];

const LS = {
  get: (k, fallback) => {
    try {
      const v = localStorage.getItem(k);

      if (!v) {
        return fallback;
      }

      const parsed = JSON.parse(v);

      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(
          (item) =>
            !FAKE_NAMES.includes(item.nome) &&
            !FAKE_NAMES.includes(item.name)
        );

        if (cleaned.length !== parsed.length) {
          localStorage.setItem(k, JSON.stringify(cleaned));
        }

        return cleaned;
      }

      return parsed;
    } catch {
      return fallback;
    }
  },

  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch { }
  },
};

const PORTADORES_SEED = [];
const DISPONIVEIS_SEED = [];

/* ================================================================ */
/* PÁGINA PRINCIPAL                                                 */
/* ================================================================ */
export default function LandingPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  /* ----- ACOMPANHANTE ----- */
  const [acompTab, setAcompTab] =
    useState("portadores");

  const [portadores, setPortadores] =
    useState([]);

  const [disponiveis, setDisponiveis] =
    useState([]);

  const [selectedPortadorId, setSelectedPortadorId] =
    useState(null);

  const [showAttachModal, setShowAttachModal] =
    useState(false);

  const [showUnbindModal, setShowUnbindModal] =
    useState(false);

  const [
    portadorParaDesvincular,
    setPortadorParaDesvincular,
  ] = useState(null);

  const [novaHora, setNovaHora] =
    useState("12:00");

  const [novaTarefa, setNovaTarefa] =
    useState("");


  const [simDist, setSimDist] =
    useState(120);

  /* ✅ GPS DO ACOMPANHANTE */
  const [
    posicaoAcompanhante,
    setPosicaoAcompanhante,
  ] = useState(null);

  /* ✅ GPS DO PORTADOR */
  const [
    localizacaoPortador,
    setLocalizacaoPortador,
  ] = useState(null);

  const [emergencyAuth, setEmergencyAuth] =
    useState(null);



  const [emergencyModal, setEmergencyModal] =
    useState(false);

  /* ----- PORTADOR ----- */
  const [portadorTab, setPortadorTab] =
    useState("rotinas");

  const [minhaRotina, setMinhaRotina] =
    useState([]);

  const [minhasMetas, setMinhasMetas] =
    useState([]);

  const [meuHumor, setMeuHumor] =
    useState(null);

  const [humoresFeedback, setHumoresFeedback] =
    useState("");

  const [pauseModal, setPauseModal] =
    useState(false);

  const [callCareModal, setCallCareModal] =
    useState(false);

  const [mensagemEnviada, setMensagemEnviada] =
    useState(null);

  const [acompanhanteVinculado, setAcompanhanteVinculado] =
    useState(null);

  /* ================================================================ */
  /* TOAST HELPER                                                     */
  /* ================================================================ */
  const addToast = useCallback(
    (
      icon,
      title,
      desc = "",
      color = "var(--ar-blue)"
    ) => {
      const id = Date.now() + Math.random();

      setToasts((prev) => [
        ...prev,
        {
          id,
          icon,
          title,
          desc,
          color,
        },
      ]);

      setTimeout(
        () =>
          setToasts((prev) =>
            prev.filter((t) => t.id !== id)
          ),
        4000
      );
    },
    []
  );

  const dismissToast = (id) =>
    setToasts((prev) =>
      prev.filter((t) => t.id !== id)
    );

  /* ================================================================ */
  /* PORTADOR SELECIONADO                                             */
  /* ================================================================ */

  const selectedPortador =
    portadores.find(
      (p) =>
        String(p.id) ===
        String(selectedPortadorId)
    ) ||
    portadores[0] ||
    null;

  const distMax = useMemo(() => {
    const limite = Number(selectedPortador?.geofenceMax);
    return Number.isFinite(limite) && limite > 0 ? limite : 150;
  }, [selectedPortador?.geofenceMax]);

  const carregarPortadoresDoServidor = useCallback(async () => {
    const response = await fetch("/api/portadores", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success || !Array.isArray(data.portadores)) {
      throw new Error(data.error || "Não foi possível carregar os portadores.");
    }

    const lista = data.portadores;
    setPortadores(lista);

    setSelectedPortadorId((atual) => {
      const aindaExiste = lista.some(
        (p) => String(p.id) === String(atual)
      );
      return aindaExiste ? atual : lista[0]?.id || null;
    });

    return lista;
  }, []);

  const carregarVinculos = useCallback(async (roleAtual) => {
    const response = await fetch("/api/vinculos", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Não foi possível carregar os vínculos.");
    }

    if (roleAtual === "acompanhante") {
      setDisponiveis(Array.isArray(data.disponiveis) ? data.disponiveis : []);
    } else {
      setDisponiveis([]);
    }

    if (roleAtual === "portador") {
      setAcompanhanteVinculado(data.acompanhante || null);
    } else {
      setAcompanhanteVinculado(null);
    }

    return data;
  }, []);


  /* ================================================================ */
  /* INIT: autenticação + carregar dados                              */
  /* ================================================================ */

  useEffect(() => {
    async function carregarDados() {
      try {
        const sessionResponse = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        if (!sessionResponse.ok) {
          localStorage.removeItem("nc_user");
          router.replace("/auth");
          return;
        }

        const sessionData = await sessionResponse.json();
        const u = sessionData.user;

        if (!u || FAKE_NAMES.includes(u.name)) {
          localStorage.removeItem("nc_user");
          router.replace("/auth");
          return;
        }

        setUser(u);
        localStorage.setItem("nc_user", JSON.stringify(u));

        let lista = [];
        try {
          lista = await carregarPortadoresDoServidor();
        } catch (apiErr) {
          console.warn("Aviso ao carregar portadores via API:", apiErr);
          setPortadores([]);
          setSelectedPortadorId(null);
        }

        try {
          await carregarVinculos(u.role);
        } catch (vinculoErr) {
          console.warn("Aviso ao carregar vínculos:", vinculoErr);
          setDisponiveis([]);
          setAcompanhanteVinculado(null);
        }

        if (u.role === "portador") {
          const myP = lista.find(
            (p) =>
              String(p.userId) ===
              String(u.id) ||
              p.nome === u.name
          );

          if (myP) {
            setMinhaRotina(
              myP.rotinas || []
            );

            setMinhasMetas(
              myP.metas || []
            );

            setSimDist(
              myP.distanciaMetros || 0
            );

            setMeuHumor(
              myP.humor || null
            );
          }
        }

        // Os portadores disponíveis agora são derivados exclusivamente
        // do PostgreSQL e do vínculo explícito em /api/vinculos.
      } catch (error) {
        console.error(
          "Erro ao carregar dados:",
          error
        );

        router.replace("/auth");
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, [router, carregarPortadoresDoServidor, carregarVinculos]);

  /* ================================================================ */
  /* PORTADOR — ENVIO AUTOMÁTICO DE LOCALIZAÇÃO                      */
  /* ================================================================ */

  useEffect(() => {
    if (
      !user ||
      user.role !== "portador"
    ) {
      return;
    }

    const meuPortador =
      portadores.find(
        (p) => String(p.userId) === String(user.id)
      );

    if (!meuPortador) {
      return;
    }

    if (!navigator.geolocation) {
      console.warn(
        "Geolocalização não é suportada por este navegador."
      );

      return;
    }

    let intervalo;

    const enviarLocalizacao = () => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            let bateria = null;

            if (navigator.getBattery) {
              try {
                const battery =
                  await navigator.getBattery();

                bateria = Math.round(
                  battery.level * 100
                );
              } catch {
                bateria = null;
              }
            }

            const response =
              await fetch(
                "/api/localizacoes",
                {
                  method: "POST",
                  headers: {
                    "Content-Type":
                      "application/json",
                  },
                  body: JSON.stringify({
                    portadorId:
                      meuPortador.id,

                    latitude:
                      position.coords
                        .latitude,

                    longitude:
                      position.coords
                        .longitude,

                    precisao:
                      Number.isFinite(position.coords.accuracy) &&
                        position.coords.accuracy >= 0
                        ? position.coords.accuracy
                        : null,

                    bateria,
                  }),
                }
              );

            const data =
              await response.json();

            if (
              !response.ok ||
              !data.success
            ) {
              throw new Error(
                data.error ||
                "Erro ao registrar localização."
              );
            }

            console.log(
              "📍 Localização enviada para o PostgreSQL:",
              data.localizacao
            );
          } catch (error) {
            console.error(
              "Erro ao enviar localização:",
              error
            );
          }
        },
        (error) => {
          console.warn(
            "Não foi possível obter o GPS:",
            error.message
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      );
    };

    enviarLocalizacao();

    intervalo = setInterval(
      enviarLocalizacao,
      30000
    );

    return () => {
      if (intervalo) {
        clearInterval(intervalo);
      }
    };
  }, [user, portadores]);

  /* ================================================================ */
  /* ACOMPANHANTE — GPS ATUAL                                        */
  /* ================================================================ */

  useEffect(() => {
    if (
      !user ||
      user.role !== "acompanhante"
    ) {
      return;
    }

    if (!navigator.geolocation) {
      console.warn(
        "Geolocalização não disponível neste navegador."
      );

      return;
    }

    const watchId =
      navigator.geolocation.watchPosition(
        (position) => {
          setPosicaoAcompanhante({
            latitude:
              position.coords.latitude,

            longitude:
              position.coords.longitude,

            precisao:
              position.coords.accuracy,
          });
        },
        (error) => {
          console.warn(
            "Erro ao obter GPS do acompanhante:",
            error.message
          );
        },
        {
          enableHighAccuracy: true,
          maximumAge: 5000,
          timeout: 10000,
        }
      );

    return () => {
      navigator.geolocation.clearWatch(
        watchId
      );
    };
  }, [user]);

  /* ================================================================ */
  /* ACOMPANHANTE — LOCALIZAÇÃO DO PORTADOR                          */
  /* ================================================================ */

  useEffect(() => {
    if (
      !user ||
      user.role !== "acompanhante" ||
      !selectedPortadorId
    ) {
      return;
    }

    let cancelado = false;
    let intervalo = null;

    const buscarLocalizacao = async () => {
      try {
        const response =
          await fetch(
            `/api/localizacoes?portadorId=${selectedPortadorId}`,
            {
              cache: "no-store",
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Erro ao buscar localização."
          );
        }

        if (
          !cancelado &&
          Array.isArray(
            data.localizacoes
          ) &&
          data.localizacoes.length > 0
        ) {
          setLocalizacaoPortador(
            data.localizacoes[0]
          );
        }
      } catch (error) {
        console.error(
          "Erro ao atualizar localização do portador:",
          error
        );
      }
    };

    buscarLocalizacao();

    intervalo = setInterval(
      buscarLocalizacao,
      5000
    );

    return () => {
      cancelado = true;

      if (intervalo) {
        clearInterval(intervalo);
      }
    };
  }, [
    user,
    selectedPortadorId,
  ]);

  /* ================================================================ */
  /* DISTÂNCIA REAL ACOMPANHANTE x PORTADOR                          */
  /* ================================================================ */

  const distanciaReal =
    posicaoAcompanhante &&
      localizacaoPortador
      ? calcularDistanciaMetros(
        posicaoAcompanhante.latitude,
        posicaoAcompanhante.longitude,
        localizacaoPortador.latitude,
        localizacaoPortador.longitude
      )
      : null;

  const geofenceAlertRef = useRef({});

  useEffect(() => {
    if (
      user?.role !== "acompanhante" ||
      !selectedPortadorId ||
      distanciaReal === null ||
      distanciaReal <= distMax
    ) {
      return;
    }

    const key = String(selectedPortadorId);
    const now = Date.now();
    const lastSent = geofenceAlertRef.current[key] || 0;

    // Evita gerar uma nova ocorrência a cada atualização de GPS.
    if (now - lastSent < 5 * 60 * 1000) return;

    geofenceAlertRef.current[key] = now;

    const registrarAlerta = async () => {
      try {
        const response = await fetch("/api/emergencias", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            portadorId: selectedPortadorId,
            latitude: localizacaoPortador?.latitude ?? null,
            longitude: localizacaoPortador?.longitude ?? null,
            status: "geofence",
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Falha ao registrar alerta de geofence.");
        }

        addToast(
          "🚨",
          "Alerta de Geofence",
          `${selectedPortador?.nome || "Portador"} ultrapassou o limite de ${distMax} m.`,
          "#dc2626"
        );
      } catch (error) {
        console.error("Erro ao registrar alerta automático de geofence:", error);
        delete geofenceAlertRef.current[key];
      }
    };

    registrarAlerta();
  }, [
    user,
    selectedPortadorId,
    selectedPortador,
    distanciaReal,
    distMax,
    localizacaoPortador,
    addToast,
  ]);

  /* ================================================================ */
  /* PERSISTÊNCIA                                                     */
  /* ================================================================ */


  /* ================================================================ */
  /* LOGOUT                                                           */
  /* ================================================================ */

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.warn("Não foi possível encerrar a sessão no servidor:", error);
    } finally {
      localStorage.removeItem("nc_auth");
      localStorage.removeItem("nc_user");
      router.push("/");
    }
  };

  /* ================================================================ */
  /* ACOMPANHANTE — VINCULAR / DESVINCULAR                           */
  /* ================================================================ */

  const handleVincular = async (cand) => {
    if (!user || user.role !== "acompanhante" || !cand?.id) return;

    try {
      const response = await fetch("/api/vinculos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portadorId: cand.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Não foi possível criar o vínculo.");
      }

      await carregarPortadoresDoServidor();
      await carregarVinculos(user.role);
      setSelectedPortadorId(cand.id);
      setShowAttachModal(false);

      addToast(
        "✅",
        "Portador vinculado!",
        `${cand.nome} agora está vinculado somente ao seu acompanhamento.`,
        "#16a34a"
      );
    } catch (error) {
      console.error("Erro ao vincular portador:", error);
      addToast(
        "❌",
        "Não foi possível vincular",
        error.message,
        "#ef4444"
      );
    }
  };

  const handleConfirmarDesvinculo = async () => {
    if (!portadorParaDesvincular || !user || user.role !== "acompanhante") {
      return;
    }

    try {
      const response = await fetch("/api/vinculos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portadorId: portadorParaDesvincular.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Não foi possível remover o vínculo.");
      }

      const listaAtualizada = await carregarPortadoresDoServidor();
      await carregarVinculos(user.role);

      if (String(selectedPortadorId) === String(portadorParaDesvincular.id)) {
        setSelectedPortadorId(listaAtualizada[0]?.id || null);
      }

      setShowUnbindModal(false);
      setPortadorParaDesvincular(null);

      addToast(
        "🚫",
        "Portador desvinculado",
        `${portadorParaDesvincular.nome} foi removido da sua lista de acompanhamento.`,
        "#e11d48"
      );
    } catch (error) {
      console.error("Erro ao desvincular portador:", error);
      addToast(
        "❌",
        "Não foi possível desvincular",
        error.message,
        "#ef4444"
      );
    }
  };

  /* ================================================================ */
  /* ACOMPANHANTE — ROTINAS                                          */
  /* ================================================================ */

  const handleAddRotina = async (
    e
  ) => {
    e.preventDefault();

    if (
      !novaTarefa.trim() ||
      !selectedPortador
    ) {
      return;
    }

    try {
      const response =
        await fetch(
          "/api/rotinas",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              portadorId:
                selectedPortador.id,
              hora: novaHora,
              titulo:
                novaTarefa.trim(),
            }),
          }
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.error ||
          "Erro ao adicionar rotina."
        );
      }

      const novaRotina =
        data.rotina;

      const updated =
        portadores.map((p) =>
          String(p.id) ===
            String(selectedPortador.id)
            ? {
              ...p,
              rotinas: [
                ...(p.rotinas || []),
                novaRotina,
              ],
            }
            : p
        );

      setPortadores(updated);

      setNovaTarefa("");

      addToast(
        "📅",
        "Tarefa adicionada!",
        `"${novaRotina.titulo}" foi adicionada à rotina de ${selectedPortador.nome}.`,
        "#16a34a"
      );
    } catch (error) {
      console.error(
        "Erro ao adicionar rotina:",
        error
      );

      addToast(
        "❌",
        "Erro ao adicionar tarefa",
        error.message,
        "#ef4444"
      );
    }
  };

  const handleRemoveRotina =
    async (rotinaId) => {
      if (!rotinaId) {
        return;
      }

      try {
        const response =
          await fetch(
            "/api/rotinas",
            {
              method: "DELETE",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                id: rotinaId,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Erro ao excluir rotina."
          );
        }

        const updated =
          portadores.map((p) =>
            String(p.id) ===
              String(
                selectedPortador?.id
              )
              ? {
                ...p,
                rotinas: (
                  p.rotinas || []
                ).filter(
                  (r) =>
                    String(r.id) !==
                    String(rotinaId)
                ),
              }
              : p
          );

        setPortadores(updated);

        addToast(
          "🗑️",
          "Rotina removida!",
          "A tarefa foi removida do PostgreSQL.",
          "#e11d48"
        );
      } catch (error) {
        console.error(
          "Erro ao remover rotina:",
          error
        );

        addToast(
          "❌",
          "Erro ao remover tarefa",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* ACOMPANHANTE — EMERGÊNCIA                                       */
  /* ================================================================ */

  const handleEmergency = (
    nome,
    fone
  ) => {
    setEmergencyAuth({
      nome,
      fone,
    });

    setEmergencyModal(true);
  };

  const handleConfirmEmergency =
    async () => {
      if (!selectedPortador) {
        addToast(
          "❌",
          "Portador não selecionado",
          "Selecione um portador antes de acionar a emergência.",
          "#ef4444"
        );

        return;
      }

      if (!emergencyAuth) {
        addToast(
          "❌",
          "Contato não selecionado",
          "Escolha uma autoridade para continuar.",
          "#ef4444"
        );

        return;
      }

      try {
        let latitude = null;
        let longitude = null;

        if (
          "geolocation" in
          navigator
        ) {
          try {
            const position =
              await new Promise(
                (
                  resolve,
                  reject
                ) => {
                  navigator.geolocation.getCurrentPosition(
                    resolve,
                    reject,
                    {
                      enableHighAccuracy:
                        true,
                      timeout: 10000,
                      maximumAge: 0,
                    }
                  );
                }
              );

            latitude =
              position.coords.latitude;

            longitude =
              position.coords.longitude;
          } catch (geoError) {
            console.warn(
              "Não foi possível obter a localização:",
              geoError
            );
          }
        }

        const response =
          await fetch(
            "/api/emergencias",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                portadorId:
                  selectedPortador.id,
                acionadaPor:
                  user?.id || null,
                latitude,
                longitude,
                status: "aberta",
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Não foi possível registrar a emergência."
          );
        }

        const emergencia =
          data.emergencia;

        const gpsTexto =
          emergencia.latitude !==
            null &&
            emergencia.longitude !==
            null
            ? `GPS: ${Number(
              emergencia.latitude
            ).toFixed(
              6
            )}, ${Number(
              emergencia.longitude
            ).toFixed(6)}`
            : "GPS: localização não disponível";

        addToast(
          "🚨",
          `Emergência registrada para ${emergencyAuth.nome}!`,
          `${gpsTexto} • Portador: ${selectedPortador.nome}`,
          "#dc2626"
        );

        setEmergencyModal(false);
        setEmergencyAuth(null);
      } catch (error) {
        console.error(
          "Erro ao registrar emergência:",
          error
        );

        addToast(
          "❌",
          "Erro na emergência",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* ACOMPANHANTE — ATUALIZAR CERCA VIRTUAL                         */
  /* ================================================================ */

  const handleGeofenceChange =
    async (novoValor) => {
      if (!selectedPortador) {
        return;
      }

      const valor =
        Number(novoValor);

      // Atualização otimista: reflete imediatamente no slider
      setPortadores((prev) =>
        prev.map((p) =>
          String(p.id) === String(selectedPortador.id)
            ? { ...p, geofenceMax: valor }
            : p
        )
      );

      try {
        const response =
          await fetch(
            "/api/portadores",
            {
              method: "PUT",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                portadorId:
                  selectedPortador.id,
                geofenceMax:
                  valor,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Não foi possível salvar a cerca virtual."
          );
        }

        const portadorAtualizado =
          data.portador;

        const updatedPortadores =
          portadores.map((p) =>
            String(p.id) ===
              String(
                selectedPortador.id
              )
              ? {
                ...p,
                geofenceMax:
                  portadorAtualizado.geofenceMax,
              }
              : p
          );

        setPortadores(
          updatedPortadores
        );
      } catch (error) {
        console.error(
          "Erro ao salvar cerca virtual:",
          error
        );

        addToast(
          "❌",
          "Erro ao salvar cerca",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* PORTADOR — ROTINAS                                               */
  /* ================================================================ */

  const handleToggleRotina =
    async (id) => {
      if (!id || !user) {
        return;
      }

      const meuPortador =
        portadores.find(
          (p) => String(p.userId) === String(user.id)
        );

      if (!meuPortador) {
        addToast(
          "❌",
          "Portador não encontrado",
          "Não foi possível localizar o portador associado ao usuário.",
          "#ef4444"
        );

        return;
      }

      const rotinaAtual = (
        meuPortador.rotinas || []
      ).find(
        (r) =>
          String(r.id) ===
          String(id)
      );

      if (!rotinaAtual) {
        addToast(
          "❌",
          "Rotina não encontrada",
          "A tarefa selecionada não foi localizada.",
          "#ef4444"
        );

        return;
      }

      const novaConcluida =
        !rotinaAtual.concluida;

      try {
        const response =
          await fetch(
            "/api/rotinas",
            {
              method: "PUT",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                id,
                concluida:
                  novaConcluida,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Erro ao atualizar rotina."
          );
        }

        const rotinaAtualizada =
          data.rotina;

        setMinhaRotina(
          (prev) =>
            prev.map((r) =>
              String(r.id) ===
                String(id)
                ? rotinaAtualizada
                : r
            )
        );

        const updatedPortadores =
          portadores.map((p) =>
            String(p.id) ===
              String(meuPortador.id)
              ? {
                ...p,
                rotinas: (
                  p.rotinas || []
                ).map((r) =>
                  String(r.id) ===
                    String(id)
                    ? rotinaAtualizada
                    : r
                ),
              }
              : p
          );

        setPortadores(
          updatedPortadores
        );

        if (
          rotinaAtualizada.concluida
        ) {
          addToast(
            "✅",
            "Tarefa concluída!",
            rotinaAtualizada.titulo,
            "#16a34a"
          );
        } else {
          addToast(
            "↩️",
            "Tarefa reaberta!",
            rotinaAtualizada.titulo,
            "#0e7490"
          );
        }
      } catch (error) {
        console.error(
          "Erro ao atualizar rotina:",
          error
        );

        addToast(
          "❌",
          "Erro ao atualizar tarefa",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* ACOMPANHANTE — METAS                                             */
  /* ================================================================ */

  const handleAddMeta =
    async () => {
      if (!selectedPortador) {
        addToast(
          "❌",
          "Nenhum portador selecionado",
          "Selecione um portador antes de criar uma meta.",
          "#ef4444"
        );

        return;
      }

      const titulo =
        window.prompt(
          `Digite o nome da nova meta para ${selectedPortador.nome}:`
        );

      if (
        !titulo ||
        !titulo.trim()
      ) {
        return;
      }

      try {
        const response =
          await fetch(
            "/api/metas",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                portadorId:
                  selectedPortador.id,
                titulo:
                  titulo.trim(),
                progresso: 0,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Erro ao criar meta."
          );
        }

        const novaMeta =
          data.meta;

        const updated =
          portadores.map((p) =>
            String(p.id) ===
              String(
                selectedPortador.id
              )
              ? {
                ...p,
                metas: [
                  ...(p.metas || []),
                  novaMeta,
                ],
              }
              : p
          );

        setPortadores(updated);

        addToast(
          "🎯",
          "Meta criada!",
          `"${novaMeta.titulo}" foi adicionada para ${selectedPortador.nome}.`,
          "#16a34a"
        );
      } catch (error) {
        console.error(
          "Erro ao criar meta:",
          error
        );

        addToast(
          "❌",
          "Erro ao criar meta",
          error.message,
          "#ef4444"
        );
      }
    };

  const handleGoalChange =
    async (
      metaId,
      amount
    ) => {
      if (!selectedPortador) {
        return;
      }

      const metaAtual = (
        selectedPortador.metas ||
        []
      ).find(
        (m) =>
          String(m.id) ===
          String(metaId)
      );

      if (!metaAtual) {
        addToast(
          "❌",
          "Meta não encontrada",
          "Não foi possível localizar a meta selecionada.",
          "#ef4444"
        );

        return;
      }

      const novoProgresso =
        Math.min(
          100,
          Math.max(
            0,
            Number(
              metaAtual.progresso ||
              0
            ) +
            Number(amount || 0)
          )
        );

      try {
        const response =
          await fetch(
            "/api/metas",
            {
              method: "PUT",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                id: metaId,
                progresso:
                  novoProgresso,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Erro ao atualizar meta."
          );
        }

        const metaAtualizada =
          data.meta;

        const updated =
          portadores.map((p) =>
            String(p.id) ===
              String(
                selectedPortador.id
              )
              ? {
                ...p,
                metas: (
                  p.metas || []
                ).map((m) =>
                  String(m.id) ===
                    String(metaId)
                    ? metaAtualizada
                    : m
                ),
              }
              : p
          );

        setPortadores(updated);

        addToast(
          "🎯",
          "Progresso atualizado!",
          `${metaAtualizada.titulo}: ${metaAtualizada.progresso}%`,
          metaAtualizada.progresso ===
            100
            ? "#16a34a"
            : "#0e7490"
        );
      } catch (error) {
        console.error(
          "Erro ao atualizar meta:",
          error
        );

        addToast(
          "❌",
          "Erro ao atualizar meta",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* PORTADOR — HUMOR                                                 */
  /* ================================================================ */

  const humores = [
    {
      key: "bem",
      emoji: "😄",
      label: "Muito Bem",
      feedback:
        "Que ótimo! Aproveite o seu dia com tranquilidade. 🌟",
    },

    {
      key: "calmo",
      emoji: "😌",
      label: "Tranquilo",
      feedback:
        "Estar tranquilo ajuda no seu bem-estar e nas atividades do dia. 🌟",
    },

    {
      key: "inquieto",
      emoji: "😟",
      label: "Inquieto / Ansioso",
      feedback:
        "Tudo bem se sentir assim. Respire fundo e faça uma pausa quando precisar. 🌬️",
    },

    {
      key: "cansado",
      emoji: "😴",
      label: "Cansado",
      feedback:
        "Seu corpo pede descanso. Que tal fazer uma pausa guiada agora? 🌿",
    },
  ];

  const handleHumor =
    async (h) => {
      if (!user) {
        return;
      }

      const meuPortador =
        portadores.find(
          (p) => String(p.userId) === String(user.id)
        );

      if (!meuPortador) {
        addToast(
          "❌",
          "Portador não encontrado",
          "Não foi possível localizar seu cadastro no sistema.",
          "#ef4444"
        );

        return;
      }

      try {
        const response =
          await fetch(
            "/api/portadores",
            {
              method: "PUT",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                portadorId:
                  meuPortador.id,
                humor: h.label,
                humorEmoji:
                  h.emoji,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Não foi possível atualizar o humor."
          );
        }

        const portadorAtualizado =
          data.portador;

        setMeuHumor(h.key);

        setHumoresFeedback(
          h.feedback
        );

        const updatedPortadores =
          portadores.map((p) =>
            String(p.id) ===
              String(
                meuPortador.id
              )
              ? {
                ...p,
                humor:
                  portadorAtualizado.humor,
                humorEmoji:
                  portadorAtualizado.humorEmoji,
              }
              : p
          );

        setPortadores(
          updatedPortadores
        );

        addToast(
          h.emoji,
          `Humor registrado: ${h.label}`,
          h.feedback,
          "#16a34a"
        );
      } catch (error) {
        console.error(
          "Erro ao atualizar humor:",
          error
        );

        addToast(
          "❌",
          "Erro ao registrar humor",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* PORTADOR — MENSAGENS RÁPIDAS                                    */
  /* ================================================================ */

  const handleMensagemRapida =
    async (msg) => {
      if (!user || !msg) {
        return;
      }

      const meuPortador =
        portadores.find(
          (p) => String(p.userId) === String(user.id)
        );

      if (!meuPortador) {
        addToast(
          "❌",
          "Portador não encontrado",
          "Não foi possível localizar seu cadastro no sistema.",
          "#ef4444"
        );

        return;
      }

      try {
        const response =
          await fetch(
            "/api/mensagens",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                portadorId:
                  meuPortador.id,
                texto: msg,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
            "Não foi possível enviar a mensagem."
          );
        }

        const novaMensagem =
          data.mensagem;

        const updatedPortadores =
          portadores.map((p) =>
            String(p.id) ===
              String(
                meuPortador.id
              )
              ? {
                ...p,
                mensagens: [
                  ...(p.mensagens ||
                    []),
                  novaMensagem,
                ],
              }
              : p
          );

        setPortadores(
          updatedPortadores
        );

        setMensagemEnviada(msg);

        addToast(
          "📢",
          "Mensagem enviada ao acompanhante!",
          `"${msg}"`,
          "#d97724"
        );

        setTimeout(
          () =>
            setMensagemEnviada(null),
          4000
        );
      } catch (error) {
        console.error(
          "Erro ao enviar mensagem:",
          error
        );

        addToast(
          "❌",
          "Erro ao enviar mensagem",
          error.message,
          "#ef4444"
        );
      }
    };

  /* ================================================================ */
  /* RENDERS                                                          */
  /* ================================================================ */

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafd",
        }}
      >
        <div
          style={{
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: 14,
            }}
          >
            <HeartTechLogo size={54} />
          </div>

          <p
            style={{
              color: "#64748b",
              fontWeight: 600,
            }}
          >
            Carregando sua área personalizada...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const meuPortadorData =
    portadores.find(
      (p) => String(p.userId) === String(user.id)
    ) || null;

  return (
    <div className={styles.dashboardWrapper}>
      <Toast
        toasts={toasts}
        dismiss={dismissToast}
      />

      {/* ============================ NAVBAR ============================ */}

      <nav className={styles.dashNavbar}>
        <div className={styles.dashNavContainer}>
          <Link
            href="/"
            className={styles.dashBrand}
          >
            <HeartTechLogo size={34} />
            <span>Heart Tech</span>
          </Link>

          <div className={styles.dashUserArea}>
            <span
              className={`${styles.userRoleBadge} ${user.role === "portador"
                ? styles.badgePortador
                : user.role ===
                  "acompanhante"
                  ? styles.badgeAcompanhante
                  : styles.badgeAdmin
                }`}
            >
              {user.role === "portador"
                ? "🌟"
                : user.role ===
                  "acompanhante"
                  ? "📋"
                  : "⚙️"}{" "}
              {user.name}
            </span>

            <button
              onClick={handleLogout}
              className={styles.logoutBtn}
            >
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className={styles.dashMain}>
        {/* ================================================================ */}
        {/* VIEW: PORTADOR                                                   */}
        {/* ================================================================ */}

        {user.role === "portador" && (
          <div>
            <div className={styles.welcomeHeader}>
              <h1
                className={
                  styles.welcomeTitle
                }
              >
                Olá, {user.name}! 🌟
              </h1>

              <p
                className={
                  styles.welcomeSubtitle
                }
              >
                Seu espaço seguro. Veja sua rotina,
                converse com seu acompanhante ou peça
                uma pausa quando precisar.
              </p>
            </div>

            <nav
              className={
                styles.portadorTabsNav
              }
            >
              {[
                {
                  key: "rotinas",
                  label:
                    "🌟 Minha Rotina & Metas",
                },

                {
                  key: "acompanhante",
                  label:
                    "👥 Meu Acompanhante",
                },

                {
                  key: "localizacao",
                  label:
                    "📍 Onde Estou",
                },

                {
                  key: "emergencia",
                  label:
                    "🛑 Ajuda & Pausa",
                },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`${styles.portadorTabBtn} ${portadorTab ===
                    t.key
                    ? styles.portadorTabActive
                    : ""
                    }`}
                  onClick={() =>
                    setPortadorTab(
                      t.key
                    )
                  }
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {/* ABA 1 */}
            {portadorTab === "rotinas" && (
              <div>
                <section
                  className={
                    styles.cardPortador
                  }
                >
                  <h2
                    className={
                      styles.cardTitleBig
                    }
                  >
                    😊 Como você está se sentindo agora?
                  </h2>

                  <div
                    className={
                      styles.feelingsGrid
                    }
                  >
                    {humores.map(
                      (h) => (
                        <button
                          key={
                            h.key
                          }
                          type="button"
                          className={`${styles.feelingBtn} ${meuHumor ===
                            h.key
                            ? styles.feelingActive
                            : ""
                            }`}
                          onClick={() =>
                            handleHumor(
                              h
                            )
                          }
                        >
                          <span
                            className={
                              styles.feelingEmoji
                            }
                          >
                            {
                              h.emoji
                            }
                          </span>

                          <span
                            className={
                              styles.feelingLabel
                            }
                          >
                            {
                              h.label
                            }
                          </span>
                        </button>
                      )
                    )}
                  </div>

                  {humoresFeedback && (
                    <div
                      style={{
                        marginTop: 16,
                        padding:
                          "12px 16px",
                        background:
                          "#f2fbfc",
                        border:
                          "1px solid #b8e3ea",
                        borderRadius: 10,
                        color:
                          "#0e7490",
                        fontWeight: 700,
                      }}
                    >
                      💬{" "}
                      {
                        humoresFeedback
                      }
                    </div>
                  )}
                </section>

                <div
                  className={
                    styles.routineGoalsContainer
                  }
                >
                  <section
                    className={
                      styles.cardBox
                    }
                  >
                    <div
                      className={
                        styles.cardBoxTitle
                      }
                    >
                      📅 Minha Rotina de Hoje
                    </div>

                    <div
                      className={
                        styles.cardBoxSubtitle
                      }
                    >
                      Clique para marcar o que você já
                      terminou:
                    </div>

                    <div
                      className={
                        styles.routineChecklist
                      }
                    >
                      {(minhaRotina.length >
                        0
                        ? minhaRotina
                        : meuPortadorData?.rotinas ||
                        []
                      ).map(
                        (task) => (
                          <div
                            key={
                              task.id
                            }
                            className={`${styles.routineCheckItem} ${task.concluida
                              ? styles.checked
                              : ""
                              }`}
                            onClick={() =>
                              handleToggleRotina(
                                task.id
                              )
                            }
                          >
                            <div
                              className={
                                styles.checkboxVisual
                              }
                            >
                              {task.concluida &&
                                "✓"}
                            </div>

                            <span
                              className={
                                styles.routineText
                              }
                            >
                              <strong>
                                {
                                  task.hora
                                }
                              </strong>{" "}
                              —{" "}
                              {
                                task.titulo
                              }
                            </span>
                          </div>
                        )
                      )}

                      {minhaRotina.length ===
                        0 &&
                        !meuPortadorData?.rotinas
                          ?.length && (
                          <p
                            style={{
                              color:
                                "#64748b",
                              fontSize:
                                "0.9rem",
                            }}
                          >
                            Nenhuma tarefa cadastrada
                            ainda. Peça ao seu
                            acompanhante para criar
                            sua rotina!
                          </p>
                        )}
                    </div>
                  </section>

                  <section
                    className={
                      styles.cardBox
                    }
                  >
                    <div
                      className={
                        styles.cardBoxTitle
                      }
                    >
                      🎯 Minhas Metas
                    </div>

                    <div
                      className={
                        styles.cardBoxSubtitle
                      }
                    >
                      Progresso das metas do seu
                      acompanhante:
                    </div>

                    <div
                      className={
                        styles.goalsList
                      }
                    >
                      {(minhasMetas.length >
                        0
                        ? minhasMetas
                        : meuPortadorData?.metas ||
                        []
                      ).map(
                        (meta) => (
                          <div
                            key={
                              meta.id
                            }
                            className={
                              styles.goalCard
                            }
                          >
                            <div
                              style={{
                                display:
                                  "flex",
                                justifyContent:
                                  "space-between",
                                marginBottom: 6,
                              }}
                            >
                              <span
                                className={
                                  styles.goalTitle
                                }
                              >
                                {
                                  meta.titulo
                                }
                              </span>

                              <span
                                className={
                                  styles.goalProgressVal
                                }
                              >
                                {
                                  meta.progresso
                                }
                                %
                              </span>
                            </div>

                            <div
                              className={
                                styles.goalProgressBar
                              }
                            >
                              <div
                                className={
                                  styles.goalProgressFill
                                }
                                style={{
                                  width: `${meta.progresso}%`,
                                  background:
                                    meta.progresso ===
                                      100
                                      ? "#16a34a"
                                      : "#0e7490",
                                }}
                              />
                            </div>

                            <div
                              style={{
                                fontSize:
                                  "0.78rem",
                                color:
                                  meta.progresso ===
                                    100
                                    ? "#16a34a"
                                    : "#64748b",
                                fontWeight: 700,
                              }}
                            >
                              {meta.progresso ===
                                100
                                ? "🎉 Parabéns! Meta 100% concluída!"
                                : "Continue, você está indo bem!"}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ABA 2 */}
            {portadorTab === "acompanhante" &&
              (() => {
                const care = acompanhanteVinculado || null;

                return (
                  <div
                    style={{
                      maxWidth: 760,
                      margin: "0 auto",
                    }}
                  >
                    <div
                      className={
                        styles.cardPortador
                      }
                    >
                      <div
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          gap: 16,
                          marginBottom: 20,
                        }}
                      >
                        <div
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius:
                              "50%",
                            background:
                              "#fef7e6",
                            color:
                              "#d97724",
                            display:
                              "flex",
                            alignItems:
                              "center",
                            justifyContent:
                              "center",
                            fontSize:
                              "1.6rem",
                          }}
                        >
                          👤
                        </div>

                        <div>
                          <span
                            style={{
                              fontSize:
                                "0.75rem",
                              textTransform:
                                "uppercase",
                              fontWeight: 800,
                              color:
                                "#0e7490",
                            }}
                          >
                            Acompanhante Vinculado
                          </span>

                          <h2
                            style={{
                              fontSize:
                                "1.3rem",
                              fontWeight: 900,
                              color:
                                "#0f4c5c",
                            }}
                          >
                            {care?.acompanhanteNome ||
                              "Não vinculado"}
                          </h2>

                          <p
                            style={{
                              fontSize:
                                "0.82rem",
                              color:
                                "#64748b",
                            }}
                          >
                            {care
                              ? `🟢 Acompanhante vinculado${care.acompanhanteTelefone ? ` • ${care.acompanhanteTelefone}` : ""}`
                              : "⚪ Nenhum acompanhante vinculado"}
                          </p>
                        </div>
                      </div>

                      {meuPortadorData
                        ?.mensagens
                        ?.length >
                        0 && (
                          <div
                            style={{
                              marginBottom: 20,
                            }}
                          >
                            <p
                              style={{
                                fontWeight: 700,
                                fontSize:
                                  "0.85rem",
                                color:
                                  "#0f4c5c",
                                marginBottom: 8,
                              }}
                            >
                              💬 Mensagens enviadas:
                            </p>

                            {meuPortadorData.mensagens
                              .slice(-3)
                              .map(
                                (m) => (
                                  <div
                                    key={
                                      m.id
                                    }
                                    style={{
                                      background:
                                        "#f2fbfc",
                                      border:
                                        "1px solid #b8e3ea",
                                      borderRadius: 8,
                                      padding:
                                        "8px 12px",
                                      marginBottom: 6,
                                      fontSize:
                                        "0.85rem",
                                      color:
                                        "#0e7490",
                                    }}
                                  >
                                    [
                                    {
                                      m.hora
                                    }
                                    ]{" "}
                                    {
                                      m.texto
                                    }
                                  </div>
                                )
                              )}
                          </div>
                        )}

                      <h3
                        style={{
                          fontSize:
                            "1rem",
                          fontWeight: 800,
                          color:
                            "#0f4c5c",
                          marginBottom: 10,
                        }}
                      >
                        Envie um recado com 1
                        toque:
                      </h3>

                      <div
                        style={{
                          display:
                            "grid",
                          gridTemplateColumns:
                            "1fr 1fr",
                          gap: 10,
                          marginBottom: 16,
                        }}
                      >
                        {[
                          {
                            msg: "Estou bem e tranquilo! 🌟",
                            bg: "#f2fbfc",
                            color: "#0e7490",
                            border: "#b8e3ea",
                          },
                          {
                            msg: "Terminei minha atividade! ✅",
                            bg: "#e8f8f1",
                            color: "#166534",
                            border: "#bbf7d0",
                          },
                          {
                            msg: "Estou em pausa para descanso 🌿",
                            bg: "#fdf2e9",
                            color: "#9c4a12",
                            border: "#f7cda9",
                          },
                          {
                            msg: "Pode vir até aqui? 🚨",
                            bg: "#fdecef",
                            color: "#be123c",
                            border: "#fecdd3",
                          },
                        ].map(
                          ({
                            msg,
                            bg,
                            color,
                            border,
                          }) => (
                            <button
                              key={
                                msg
                              }
                              type="button"
                              onClick={() =>
                                handleMensagemRapida(
                                  msg
                                )
                              }
                              style={{
                                padding:
                                  "12px 10px",
                                background:
                                  bg,
                                color,
                                border: `1.5px solid ${border}`,
                                borderRadius: 10,
                                fontSize:
                                  "0.82rem",
                                fontWeight: 700,
                                cursor:
                                  "pointer",
                                fontFamily:
                                  "inherit",
                                textAlign:
                                  "left",
                              }}
                            >
                              {msg}
                            </button>
                          )
                        )}
                      </div>

                      {mensagemEnviada && (
                        <div
                          style={{
                            padding:
                              "10px 14px",
                            background:
                              "#ecfdf5",
                            border:
                              "1px solid #86efac",
                            borderRadius: 8,
                            color:
                              "#166534",
                            fontWeight: 700,
                            fontSize:
                              "0.875rem",
                          }}
                        >
                          ✓ Enviado: &ldquo;
                          {
                            mensagemEnviada
                          }
                          &rdquo;
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

            {/* ABA 3 — LOCALIZAÇÃO DO PORTADOR */}
            {portadorTab === "localizacao" && (
              <div
                className={
                  styles.locationSection
                }
              >
                <div
                  className={
                    styles.mapVisualCard
                  }
                >
                  <h3
                    style={{
                      fontSize:
                        "1.1rem",
                      fontWeight: 800,
                      color:
                        "#0f4c5c",
                      marginBottom: 14,
                    }}
                  >
                    🗺️ Mapa de Posição & Zona
                    de Segurança
                  </h3>

                  <div
                    className={
                      styles.mapContainer
                    }
                  >
                    <div
                      className={
                        styles.mapGridPattern
                      }
                    />

                    <div
                      className={
                        styles.geofenceCircle
                      }
                      style={{
                        width: Math.min(
                          340,
                          distMax * 1.2
                        ),
                        height: Math.min(
                          340,
                          distMax * 1.2
                        ),
                      }}
                    />

                    <div
                      className={
                        styles.pinAcompanhante
                      }
                      title="Acompanhante"
                    >
                      🏠
                    </div>

                    <div
                      className={
                        styles.pinPortador
                      }
                      style={{
                        transform: `translate(${Math.min(
                          130,
                          (distanciaReal ||
                            0) *
                          0.75
                        )}px, -${Math.min(
                          100,
                          (distanciaReal ||
                            0) *
                          0.55
                        )}px)`,
                      }}
                      title={`Você (${distanciaReal !==
                        null
                        ? distanciaReal
                        : "—"
                        }m)`}
                    >
                      🌟
                    </div>

                    <div
                      className={
                        styles.pulseWave
                      }
                      style={{
                        transform: `translate(${Math.min(
                          130,
                          (distanciaReal ||
                            0) *
                          0.75
                        )}px, -${Math.min(
                          100,
                          (distanciaReal ||
                            0) *
                          0.55
                        )}px)`,
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display:
                        "flex",
                      justifyContent:
                        "space-around",
                      marginTop: 12,
                      fontSize:
                        "0.78rem",
                      color:
                        "#64748b",
                    }}
                  >
                    <span>
                      🏠 Acompanhante
                    </span>

                    <span>
                      🌟 Você
                    </span>

                    <span>
                      ⭕ Limite Seguro
                    </span>
                  </div>
                </div>

                <div
                  className={
                    styles.mapControlsPanel
                  }
                >
                  <div
                    className={
                      styles.geofenceCard
                    }
                  >
                    <h3
                      style={{
                        fontSize:
                          "1.05rem",
                        fontWeight: 800,
                        color:
                          "#0f4c5c",
                        marginBottom: 12,
                      }}
                    >
                      Status
                    </h3>

                    <div
                      className={`${styles.distanceStatusBox} ${distanciaReal !==
                        null &&
                        distanciaReal >
                        distMax
                        ? styles.statusAlert
                        : styles.statusSafe
                        }`}
                    >
                      <div>
                        <span
                          style={{
                            fontSize:
                              "0.75rem",
                            textTransform:
                              "uppercase",
                            fontWeight: 700,
                            display:
                              "block",
                          }}
                        >
                          Sua distância
                        </span>

                        <div
                          className={
                            styles.distanceNumber
                          }
                        >
                          {distanciaReal !==
                            null
                            ? `${distanciaReal}m`
                            : "Aguardando GPS..."}
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize:
                            "1.8rem",
                        }}
                      >
                        {distanciaReal !==
                          null &&
                          distanciaReal >
                          distMax
                          ? "⚠️"
                          : "🛡️"}
                      </span>
                    </div>

                    {distanciaReal !==
                      null &&
                      distanciaReal >
                      distMax ? (
                      <p
                        style={{
                          padding:
                            "10px 14px",
                          background:
                            "#fef2f2",
                          border:
                            "1px solid #fca5a5",
                          borderRadius: 8,
                          color:
                            "#991b1b",
                          fontSize:
                            "0.82rem",
                          fontWeight: 700,
                        }}
                      >
                        ⚠️ Você está além do
                        limite de{" "}
                        {distMax}m! Fale com seu
                        acompanhante.
                      </p>
                    ) : (
                      <p
                        style={{
                          padding:
                            "10px 14px",
                          background:
                            "#f0fdf4",
                          border:
                            "1px solid #86efac",
                          borderRadius: 8,
                          color:
                            "#166534",
                          fontSize:
                            "0.82rem",
                          fontWeight: 700,
                        }}
                      >
                        ✓ Você está dentro da
                        zona segura!
                      </p>
                    )}
                  </div>

                  <div
                    className={
                      styles.cardBox
                    }
                    style={{
                      textAlign:
                        "center",
                    }}
                  >
                    <p
                      style={{
                        fontWeight: 700,
                        color:
                          "#0f4c5c",
                        marginBottom: 10,
                      }}
                    >
                      📍 Solicitar reencontro
                    </p>

                    <button
                      className="btn-primary"
                      style={{
                        width: "100%",
                      }}
                      onClick={() =>
                        handleMensagemRapida(
                          "Estou esperando você me encontrar aqui! 📍"
                        )
                      }
                    >
                      Me Encontre Aqui
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ABA 4 */}
            {portadorTab === "emergencia" && (
              <div
                style={{
                  maxWidth: 760,
                  margin: "0 auto",
                }}
              >
                <section
                  style={{
                    background:
                      "linear-gradient(135deg,#e6f6f8,#e8f8f1)",
                    border:
                      "2px solid #b8e3ea",
                    borderRadius: 20,
                    padding:
                      "32px 24px",
                    textAlign:
                      "center",
                    marginBottom: 24,
                  }}
                >
                  <span
                    style={{
                      fontSize:
                        "3rem",
                    }}
                  >
                    🌿
                  </span>

                  <h2
                    style={{
                      fontSize:
                        "1.6rem",
                      fontWeight: 900,
                      color:
                        "#0f4c5c",
                      margin:
                        "8px 0",
                    }}
                  >
                    Pausa &amp; Bem-Estar
                  </h2>

                  <p
                    style={{
                      color:
                        "#2f3f48",
                      lineHeight:
                        1.6,
                      maxWidth:
                        520,
                      margin:
                        "0 auto 20px",
                    }}
                  >
                    Se você estiver cansado, ansioso ou
                    precisando desacelerar, clique abaixo para
                    fazer uma pausa guiada de respiração.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setPauseModal(
                        true
                      )
                    }
                    style={{
                      background:
                        "#0e7490",
                      color:
                        "white",
                      padding:
                        "16px 28px",
                      borderRadius:
                        9999,
                      border:
                        "none",
                      fontWeight: 800,
                      fontSize:
                        "1.08rem",
                      cursor:
                        "pointer",
                      display:
                        "inline-flex",
                      alignItems:
                        "center",
                      gap: 10,
                      boxShadow: "0 4px 14px rgba(14, 116, 144, 0.28)",
                    }}
                  >
                    🌿 Iniciar Pausa Guiada Agora
                  </button>
                </section>

                <div
                  className={
                    styles.cardPortador
                  }
                  style={{
                    textAlign:
                      "center",
                  }}
                >
                  <span
                    style={{
                      fontSize:
                        "2rem",
                    }}
                  >
                    📢
                  </span>

                  <h3
                    style={{
                      fontSize:
                        "1.2rem",
                      fontWeight: 800,
                      color:
                        "#0f4c5c",
                      margin:
                        "8px 0",
                    }}
                  >
                    Chamar meu Acompanhante
                  </h3>

                  <p
                    style={{
                      fontSize:
                        "0.88rem",
                      color:
                        "#64748b",
                      marginBottom:
                        16,
                    }}
                  >
                    Isso envia um alerta sonoro e
                    sua localização para o celular
                    do seu acompanhante.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setCallCareModal(
                        true
                      )
                    }
                    style={{
                      background:
                        "#0e7490",
                      color:
                        "white",
                      padding:
                        "14px 24px",
                      borderRadius:
                        9999,
                      border:
                        "none",
                      fontWeight: 800,
                      fontSize:
                        "1rem",
                      cursor:
                        "pointer",
                      width:
                        "100%",
                    }}
                  >
                    🚨 Chamar Acompanhante
                    Imediatamente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW: ACOMPANHANTE                                               */}
        {/* ================================================================ */}

        {user.role ===
          "acompanhante" && (
            <div>
              <div
                className={
                  styles.welcomeHeader
                }
              >
                <h1
                  className={
                    styles.welcomeTitle
                  }
                >
                  Central do Acompanhante
                </h1>

                <p
                  className={
                    styles.welcomeSubtitle
                  }
                >
                  Monitore portadores, gerencie rotinas
                  e metas, veja a localização em tempo
                  real e acione suporte de emergência.
                </p>
              </div>

              <nav
                className={
                  styles.acompTabsNav
                }
              >
                {[
                  {
                    key: "portadores",
                    label: `👥 Meus Portadores (${portadores.length})`,
                  },
                  {
                    key: "rotinas",
                    label:
                      "📅 Rotinas & Metas",
                  },
                  {
                    key: "localizacao",
                    label:
                      "📍 Localização & Cerca Virtual",
                  },
                  {
                    key: "mensagens",
                    label:
                      "💬 Mensagens",
                  },
                  {
                    key: "emergencia",
                    label:
                      "🚨 Emergência",
                  },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`${styles.acompTabBtn} ${acompTab ===
                      t.key
                      ? styles.acompTabActive
                      : ""
                      }`}
                    onClick={() =>
                      setAcompTab(
                        t.key
                      )
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </nav>

              {/* ============================================================ */}
              {/* ABA 1 — PORTADORES                                            */}
              {/* ============================================================ */}

              {acompTab ===
                "portadores" && (
                  <div>
                    <div
                      style={{
                        display:
                          "flex",
                        justifyContent:
                          "space-between",
                        alignItems:
                          "center",
                        marginBottom:
                          18,
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            fontSize:
                              "1.15rem",
                            fontWeight: 800,
                            color:
                              "#0f4c5c",
                          }}
                        >
                          Portadores Sob Seu Cuidado
                        </h3>

                        <p
                          style={{
                            fontSize:
                              "0.82rem",
                            color:
                              "#64748b",
                          }}
                        >
                          Clique em um card para
                          selecioná-lo como ativo. Use
                          os botões para vincular ou
                          desvincular.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShowAttachModal(
                            true
                          )
                        }
                        className="btn-primary"
                        style={{
                          padding:
                            "9px 16px",
                          fontSize:
                            "0.875rem",
                        }}
                      >
                        ➕ Vincular Novo
                      </button>
                    </div>

                    {portadores.length >
                      0 ? (
                      <div
                        className={
                          styles.portadoresGrid
                        }
                      >
                        {portadores.map(
                          (p) => (
                            <div
                              key={
                                p.id
                              }
                              className={`${styles.portadorCard} ${selectedPortadorId ===
                                p.id
                                ? styles.selectedPortador
                                : ""
                                }`}
                              onClick={() =>
                                setSelectedPortadorId(
                                  p.id
                                )
                              }
                            >
                              <div>
                                <div
                                  className={
                                    styles.portadorCardTop
                                  }
                                >
                                  <div
                                    className={
                                      styles.portadorInfo
                                    }
                                  >
                                    <div
                                      className={
                                        styles.portadorAvatar
                                      }
                                    >
                                      {
                                        p.nome.charAt(
                                          0
                                        )
                                      }
                                    </div>

                                    <div>
                                      <div
                                        className={
                                          styles.portadorName
                                        }
                                      >
                                        {
                                          p.nome
                                        }
                                      </div>

                                      <div
                                        className={
                                          styles.portadorMeta
                                        }
                                      >
                                        {
                                          p.idade
                                        }{" "}
                                        •{" "}
                                        {
                                          p.condicao
                                        }
                                      </div>
                                    </div>
                                  </div>

                                  <span
                                    className={`${styles.portadorStatusPill} ${p.humor?.includes(
                                      "Pausa"
                                    )
                                      ? styles.statusYellow
                                      : styles.statusGreen
                                      }`}
                                  >
                                    {
                                      p.humorEmoji
                                    }{" "}
                                    {
                                      p.humor
                                    }
                                  </span>
                                </div>

                                <div
                                  className={
                                    styles.portadorDetailsGrid
                                  }
                                >
                                  <div
                                    className={
                                      styles.portadorDetailItem
                                    }
                                  >
                                    <strong>
                                      Local
                                    </strong>

                                    <span>
                                      {p.local}
                                    </span>
                                  </div>

                                  <div
                                    className={
                                      styles.portadorDetailItem
                                    }
                                  >
                                    <strong>
                                      Distância
                                    </strong>

                                    <span>
                                      {
                                        p.distanciaMetros
                                      }
                                      m • 🔋{" "}
                                      {
                                        p.bateria
                                      }
                                      %
                                    </span>
                                  </div>
                                </div>

                                {p.mensagens
                                  ?.length >
                                  0 && (
                                    <div
                                      style={{
                                        marginTop: 10,
                                        padding:
                                          "8px 12px",
                                        background:
                                          "#f2fbfc",
                                        borderRadius: 8,
                                        fontSize:
                                          "0.8rem",
                                        color:
                                          "#0e7490",
                                        border:
                                          "1px solid #b8e3ea",
                                      }}
                                    >
                                      📢{" "}
                                      <strong>
                                        Última mensagem:
                                      </strong>{" "}
                                      {
                                        p
                                          .mensagens[
                                          p.mensagens
                                            .length -
                                          1
                                        ].texto
                                      }
                                    </div>
                                  )}
                              </div>

                              <div
                                className={
                                  styles.portadorCardFooter
                                }
                              >
                                <span
                                  style={{
                                    fontSize:
                                      "0.75rem",
                                    fontWeight:
                                      700,
                                    color:
                                      selectedPortadorId ===
                                        p.id
                                        ? "#0e7490"
                                        : "#64748b",
                                  }}
                                >
                                  {selectedPortadorId ===
                                    p.id
                                    ? "✓ Portador Ativo"
                                    : "Clique para gerenciar"}
                                </span>

                                <button
                                  type="button"
                                  className={
                                    styles.btnUnbindPortador
                                  }
                                  onClick={(
                                    e
                                  ) => {
                                    e.stopPropagation();

                                    setPortadorParaDesvincular(
                                      p
                                    );

                                    setShowUnbindModal(
                                      true
                                    );
                                  }}
                                >
                                  🚫 Desvincular
                                </button>
                              </div>
                            </div>
                          )
                        )}

                        <div
                          className={
                            styles.btnAttachNew
                          }
                          onClick={() =>
                            setShowAttachModal(
                              true
                            )
                          }
                        >
                          <span
                            style={{
                              fontSize:
                                "1.8rem",
                            }}
                          >
                            ➕
                          </span>

                          <span>
                            Vincular Portador
                            Disponível
                          </span>

                          <span
                            style={{
                              fontSize:
                                "0.75rem",
                              color:
                                "#64748b",
                              fontWeight:
                                400,
                            }}
                          >
                            Encontre usuários aguardando
                            acompanhamento
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          background:
                            "white",
                          padding:
                            "40px 20px",
                          borderRadius:
                            16,
                          border:
                            "1.5px dashed #cbd5e1",
                          textAlign:
                            "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize:
                              "2.5rem",
                            marginBottom:
                              10,
                          }}
                        >
                          👥
                        </div>

                        <h3
                          style={{
                            fontSize:
                              "1.15rem",
                            fontWeight:
                              700,
                            color:
                              "#1e293b",
                            marginBottom:
                              6,
                          }}
                        >
                          Nenhum portador vinculado
                        </h3>

                        <p
                          style={{
                            color:
                              "#64748b",
                            fontSize:
                              "0.9rem",
                            maxWidth:
                              400,
                            margin:
                              "0 auto 18px",
                          }}
                        >
                          Clique abaixo para
                          vincular-se a um portador
                          disponível na plataforma.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setShowAttachModal(
                              true
                            )
                          }
                          className="btn-primary"
                        >
                          ➕ Vincular Portador
                          Agora
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* ============================================================ */}
              {/* ABA 2 — ROTINAS E METAS                                      */}
              {/* ============================================================ */}

              {acompTab ===
                "rotinas" && (
                  selectedPortador ? (
                    <div
                      className={
                        styles.routineGoalsContainer
                      }
                    >
                      <div
                        className={
                          styles.cardBox
                        }
                      >
                        <div
                          className={
                            styles.cardBoxTitle
                          }
                        >
                          📅 Rotina de{" "}
                          {
                            selectedPortador.nome
                          }
                        </div>

                        <div
                          className={
                            styles.cardBoxSubtitle
                          }
                        >
                          Tarefas que aparecem na tela do
                          portador.
                        </div>

                        <div
                          className={
                            styles.routineListAcomp
                          }
                        >
                          {(
                            selectedPortador.rotinas ||
                            []
                          ).map(
                            (r) => (
                              <div
                                key={
                                  r.id
                                }
                                className={
                                  styles.routineItemAcomp
                                }
                              >
                                <div
                                  style={{
                                    display:
                                      "flex",
                                    alignItems:
                                      "center",
                                    gap: 10,
                                  }}
                                >
                                  <span
                                    className={
                                      styles.routineTimeBadge
                                    }
                                  >
                                    {
                                      r.hora
                                    }
                                  </span>

                                  <span
                                    style={{
                                      fontSize:
                                        "0.88rem",
                                      fontWeight: 600,
                                      color:
                                        r.concluida
                                          ? "#16a34a"
                                          : "#1e293b",
                                    }}
                                  >
                                    {r.concluida
                                      ? "✓ "
                                      : ""}
                                    {
                                      r.titulo
                                    }
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  className={
                                    styles.removeTaskBtn
                                  }
                                  onClick={() =>
                                    handleRemoveRotina(
                                      r.id
                                    )
                                  }
                                >
                                  ✕
                                </button>
                              </div>
                            )
                          )}

                          {!selectedPortador
                            .rotinas
                            ?.length && (
                              <p
                                style={{
                                  color:
                                    "#64748b",
                                  fontSize:
                                    "0.88rem",
                                }}
                              >
                                Nenhuma tarefa ainda.
                                Adicione abaixo.
                              </p>
                            )}
                        </div>

                        <form
                          onSubmit={
                            handleAddRotina
                          }
                          className={
                            styles.addRoutineForm
                          }
                        >
                          <input
                            type="time"
                            className={
                              styles.inputTask
                            }
                            style={{
                              maxWidth:
                                110,
                            }}
                            value={
                              novaHora
                            }
                            onChange={(
                              e
                            ) =>
                              setNovaHora(
                                e.target
                                  .value
                              )
                            }
                            required
                          />

                          <input
                            type="text"
                            className={
                              styles.inputTask
                            }
                            placeholder="Ex: Terapia Ocupacional"
                            value={
                              novaTarefa
                            }
                            onChange={(
                              e
                            ) =>
                              setNovaTarefa(
                                e.target
                                  .value
                              )
                            }
                            required
                          />

                          <button
                            type="submit"
                            className="btn-primary"
                            style={{
                              padding:
                                "10px 16px",
                              whiteSpace:
                                "nowrap",
                            }}
                          >
                            + Adicionar
                          </button>
                        </form>
                      </div>

                      <div
                        className={
                          styles.cardBox
                        }
                      >
                        <div
                          className={
                            styles.cardBoxTitle
                          }
                        >
                          🎯 Metas de{" "}
                          {
                            selectedPortador.nome
                          }
                        </div>

                        <div
                          className={
                            styles.cardBoxSubtitle
                          }
                        >
                          Acompanhe e ajuste o progresso
                          de cada meta.
                        </div>

                        <div
                          className={
                            styles.goalsList
                          }
                        >
                          {(
                            selectedPortador.metas ||
                            []
                          ).map(
                            (m) => (
                              <div
                                key={
                                  m.id
                                }
                                className={
                                  styles.goalCard
                                }
                              >
                                <div
                                  style={{
                                    display:
                                      "flex",
                                    justifyContent:
                                      "space-between",
                                    marginBottom:
                                      6,
                                  }}
                                >
                                  <span
                                    className={
                                      styles.goalTitle
                                    }
                                  >
                                    {
                                      m.titulo
                                    }
                                  </span>

                                  <span
                                    className={
                                      styles.goalProgressVal
                                    }
                                  >
                                    {
                                      m.progresso
                                    }
                                    %
                                  </span>
                                </div>

                                <div
                                  className={
                                    styles.goalProgressBar
                                  }
                                >
                                  <div
                                    className={
                                      styles.goalProgressFill
                                    }
                                    style={{
                                      width: `${m.progresso}%`,
                                      background:
                                        m.progresso ===
                                          100
                                          ? "#16a34a"
                                          : "#0e7490",
                                    }}
                                  />
                                </div>

                                <div
                                  className={
                                    styles.goalActionBtns
                                  }
                                >
                                  <button
                                    type="button"
                                    className={
                                      styles.btnGoalStep
                                    }
                                    onClick={() =>
                                      handleGoalChange(
                                        m.id,
                                        -15
                                      )
                                    }
                                  >
                                    - 15%
                                  </button>

                                  <button
                                    type="button"
                                    className={
                                      styles.btnGoalStep
                                    }
                                    onClick={() =>
                                      handleGoalChange(
                                        m.id,
                                        15
                                      )
                                    }
                                  >
                                    + 15%
                                  </button>
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={
                            handleAddMeta
                          }
                          style={{
                            width:
                              "100%",
                            marginTop: 14,
                            padding: 10,
                            background:
                              "white",
                            border:
                              "1.5px dashed #0e7490",
                            borderRadius:
                              8,
                            color:
                              "#0e7490",
                            fontWeight: 700,
                            cursor:
                              "pointer",
                          }}
                        >
                          ➕ Criar Nova Meta
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        background:
                          "white",
                        padding: 30,
                        borderRadius:
                          12,
                        textAlign:
                          "center",
                      }}
                    >
                      <p
                        style={{
                          color:
                            "#64748b",
                          marginBottom:
                            14,
                        }}
                      >
                        Vincule um portador primeiro
                        para gerenciar rotinas.
                      </p>

                      <button
                        onClick={() =>
                          setAcompTab(
                            "portadores"
                          )
                        }
                        className="btn-primary"
                      >
                        Ir para Portadores
                      </button>
                    </div>
                  )
                )}

              {/* ============================================================ */}
              {/* ABA 3 — LOCALIZAÇÃO E CERCA                                 */}
              {/* ============================================================ */}

              {acompTab === "localizacao" && (
                selectedPortador ? (
                  <div className={styles.locationSection}>

                    {/* ====================================================== */}
                    {/* MAPA                                                   */}
                    {/* ====================================================== */}

                    <div className={styles.mapVisualCard}>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 14,
                          gap: 15,
                          flexWrap: "wrap",
                        }}
                      >

                        <div>

                          <h3
                            style={{
                              fontSize: "1.1rem",
                              fontWeight: 800,
                              color: "#0f4c5c",
                              marginBottom: 4,
                            }}
                          >
                            Posição em Tempo Real
                          </h3>

                          <span
                            style={{
                              fontSize: "0.8rem",
                              color: "#64748b",
                            }}
                          >
                            Rastreando:{" "}
                            <strong>
                              {selectedPortador.nome}
                            </strong>
                          </span>

                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: "0.78rem",
                            color: "#64748b",
                          }}
                        >

                          <span>
                            📡 GPS em tempo real
                          </span>

                          <span
                            style={{
                              width: 9,
                              height: 9,
                              borderRadius: "50%",
                              background:
                                distanciaReal !== null
                                  ? "#16a34a"
                                  : "#f59e0b",
                              display: "inline-block",
                            }}
                          />

                          <strong>
                            {distanciaReal !== null
                              ? "Conectado"
                              : "Aguardando GPS"}
                          </strong>

                        </div>

                      </div>

                      {/* ================================================== */}
                      {/* MAPA REAL                                          */}
                      {/* ================================================== */}

                      <MapaLocalizacao
                        latitude={
                          localizacaoPortador?.latitude
                        }
                        longitude={
                          localizacaoPortador?.longitude
                        }
                        companionLatitude={
                          posicaoAcompanhante?.latitude
                        }
                        companionLongitude={
                          posicaoAcompanhante?.longitude
                        }
                        geofence={distMax}
                        portadorNome={
                          selectedPortador.nome
                        }
                      />

                      {/* ================================================== */}
                      {/* LEGENDA                                            */}
                      {/* ================================================== */}

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-around",
                          marginTop: 12,
                          fontSize: "0.78rem",
                          color: "#64748b",
                          gap: 10,
                          flexWrap: "wrap",
                        }}
                      >

                        <span>
                          🏠 Você
                        </span>

                        <span>
                          🌟 {selectedPortador.nome}
                        </span>

                        <span>
                          ⭕ Cerca Virtual
                        </span>

                      </div>

                    </div>

                    {/* ====================================================== */}
                    {/* CONTROLES                                             */}
                    {/* ====================================================== */}

                    <div
                      className={
                        styles.mapControlsPanel
                      }
                    >

                      <div
                        className={
                          styles.geofenceCard
                        }
                      >

                        <h3
                          style={{
                            fontSize: "1.05rem",
                            fontWeight: 800,
                            color: "#0f4c5c",
                            marginBottom: 12,
                          }}
                        >
                          Distância & Cerca
                        </h3>

                        {/* DISTÂNCIA */}

                        <div
                          className={`${styles.distanceStatusBox} ${distanciaReal !== null &&
                            distanciaReal > distMax
                            ? styles.statusAlert
                            : styles.statusSafe
                            }`}
                        >

                          <div>

                            <span
                              style={{
                                fontSize: "0.75rem",
                                textTransform: "uppercase",
                                fontWeight: 700,
                                display: "block",
                              }}
                            >
                              Distância Atual
                            </span>

                            <div
                              className={
                                styles.distanceNumber
                              }
                            >
                              {distanciaReal !== null
                                ? `${distanciaReal}m`
                                : "Aguardando GPS"}
                            </div>

                          </div>

                          <span
                            style={{
                              fontSize: "1.8rem",
                            }}
                          >
                            {distanciaReal !== null &&
                              distanciaReal > distMax
                              ? "⚠️"
                              : "🛡️"}
                          </span>

                        </div>

                        {/* ALERTA */}

                        {distanciaReal !== null &&
                          distanciaReal > distMax && (
                            <div
                              style={{
                                padding: "10px 14px",
                                background: "#fee2e2",
                                border:
                                  "1px solid #fca5a5",
                                borderRadius: 8,
                                color: "#991b1b",
                                fontWeight: 700,
                                fontSize: "0.82rem",
                                marginBottom: 14,
                              }}
                            >
                              🚨 ALERTA:{" "}
                              {selectedPortador.nome} ultrapassou{" "}
                              {distMax}m!
                            </div>
                          )}

                        {/* STATUS */}

                        {distanciaReal === null ? (

                          <p
                            style={{
                              padding: "10px 14px",
                              background: "#f8fafc",
                              border:
                                "1px solid #cbd5e1",
                              borderRadius: 8,
                              color: "#475569",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                            }}
                          >
                            📡 Aguardando localização dos
                            dois dispositivos.
                          </p>

                        ) : distanciaReal > distMax ? (

                          <p
                            style={{
                              padding: "10px 14px",
                              background: "#fef2f2",
                              border:
                                "1px solid #fca5a5",
                              borderRadius: 8,
                              color: "#991b1b",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                            }}
                          >
                            ⚠️ {selectedPortador.nome} está
                            fora da cerca virtual.
                          </p>

                        ) : (

                          <p
                            style={{
                              padding: "10px 14px",
                              background: "#f0fdf4",
                              border:
                                "1px solid #86efac",
                              borderRadius: 8,
                              color: "#166534",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                            }}
                          >
                            ✓ {selectedPortador.nome} está
                            dentro da zona segura.
                          </p>

                        )}

                        {/* LIMITE */}

                        <label
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#334155",
                            marginBottom: 6,
                          }}
                        >
                          <span>
                            Distância Máxima Permitida:
                          </span>

                          <strong>
                            {distMax}m
                          </strong>
                        </label>

                        <input
                          type="range"
                          min="30"
                          max="500"
                          step="10"
                          value={distMax}
                          onChange={(e) =>
                            handleGeofenceChange(
                              e.target.value
                            )
                          }
                          className={
                            styles.rangeSlider
                          }
                        />

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "0.72rem",
                            color: "#64748b",
                          }}
                        >
                          <span>30m</span>
                          <span>250m</span>
                          <span>500m</span>
                        </div>

                      </div>

                      {/* ================================================== */}
                      {/* EMERGÊNCIA                                         */}
                      {/* ================================================== */}

                      <div
                        className={
                          styles.emergencyPanel
                        }
                      >

                        <div
                          className={
                            styles.emergencyTitle
                          }
                        >
                          ⚠️ Acionar Socorro
                        </div>

                        <div
                          className={
                            styles.emergencyDesc
                          }
                        >
                          Envio imediato de GPS e
                          prontuário de{" "}
                          {selectedPortador.nome}.
                        </div>

                        <button
                          type="button"
                          className={
                            styles.btnCallAuthorities
                          }
                          onClick={() =>
                            handleEmergency(
                              "Polícia Militar",
                              "190"
                            )
                          }
                        >
                          🚨 Acionar Autoridades
                        </button>

                      </div>

                    </div>

                  </div>

                ) : (

                  <div
                    style={{
                      background: "white",
                      padding: 30,
                      borderRadius: 12,
                      textAlign: "center",
                    }}
                  >
                    <p
                      style={{
                        color: "#64748b",
                        marginBottom: 14,
                      }}
                    >
                      Selecione um portador para monitorar.
                    </p>

                    <button
                      onClick={() =>
                        setAcompTab("portadores")
                      }
                      className="btn-primary"
                    >
                      Ir para Portadores
                    </button>

                  </div>

                )
              )}

              {/* ============================================================ */}
              {/* ABA 4 — MENSAGENS                                           */}
              {/* ============================================================ */}

              {acompTab ===
                "mensagens" && (
                  <div>
                    <h3
                      style={{
                        fontSize:
                          "1.15rem",
                        fontWeight:
                          800,
                        color:
                          "#0f4c5c",
                        marginBottom:
                          16,
                      }}
                    >
                      💬 Mensagens Recebidas dos Portadores
                    </h3>

                    {portadores.some(
                      (p) =>
                        p.mensagens
                          ?.length >
                        0
                    ) ? (
                      portadores
                        .filter(
                          (p) =>
                            p.mensagens
                              ?.length >
                            0
                        )
                        .map((p) => (
                          <div
                            key={
                              p.id
                            }
                            className={
                              styles.cardBox
                            }
                            style={{
                              marginBottom:
                                16,
                            }}
                          >
                            <div
                              style={{
                                fontWeight:
                                  800,
                                color:
                                  "#0f4c5c",
                                fontSize:
                                  "1rem",
                                marginBottom:
                                  10,
                              }}
                            >
                              {
                                p.humorEmoji
                              }{" "}
                              {
                                p.nome
                              }
                            </div>

                            {p.mensagens.map(
                              (m) => (
                                <div
                                  key={
                                    m.id
                                  }
                                  style={{
                                    padding:
                                      "8px 14px",
                                    background:
                                      "#f2fbfc",
                                    border:
                                      "1px solid #b8e3ea",
                                    borderRadius:
                                      8,
                                    marginBottom:
                                      8,
                                    fontSize:
                                      "0.875rem",
                                    color:
                                      "#1e293b",
                                  }}
                                >
                                  <span
                                    style={{
                                      color:
                                        "#64748b",
                                      fontSize:
                                        "0.75rem",
                                      fontWeight:
                                        700,
                                    }}
                                  >
                                    [
                                    {
                                      m.hora
                                    }
                                    ]
                                  </span>
                                  &nbsp;
                                  {
                                    m.texto
                                  }
                                </div>
                              )
                            )}
                          </div>
                        ))
                    ) : (
                      <div
                        style={{
                          background:
                            "white",
                          padding:
                            "36px 20px",
                          borderRadius:
                            16,
                          border:
                            "1.5px dashed #cbd5e1",
                          textAlign:
                            "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize:
                              "2rem",
                            marginBottom:
                              8,
                          }}
                        >
                          💬
                        </div>

                        <p
                          style={{
                            color:
                              "#64748b",
                          }}
                        >
                          Nenhuma mensagem recebida
                          ainda. Os portadores podem enviar
                          recados rápidos da aba{" "}
                          <strong>
                            Meu Acompanhante
                          </strong>
                          .
                        </p>
                      </div>
                    )}
                  </div>
                )}

              {/* ============================================================ */}
              {/* ABA 5 — EMERGÊNCIA                                          */}
              {/* ============================================================ */}

              {acompTab ===
                "emergencia" && (
                  <div
                    style={{
                      maxWidth: 760,
                      margin: "0 auto",
                    }}
                  >
                    <div
                      className={
                        styles.emergencyPanel
                      }
                      style={{
                        padding:
                          "36px 28px",
                      }}
                    >
                      <span
                        style={{
                          fontSize:
                            "3rem",
                          display:
                            "block",
                          marginBottom:
                            8,
                        }}
                      >
                        🚨
                      </span>

                      <h2
                        style={{
                          fontSize:
                            "1.7rem",
                          fontWeight:
                            900,
                          color:
                            "#991b1b",
                          marginBottom:
                            8,
                        }}
                      >
                        Central de Emergência
                      </h2>

                      <p
                        style={{
                          color:
                            "#7f1d1d",
                          fontSize:
                            "0.92rem",
                          lineHeight:
                            1.6,
                          maxWidth:
                            600,
                          margin:
                            "0 auto 26px",
                        }}
                      >
                        Em caso de fuga, desorientação
                        ou crise, acione as autoridades. O
                        sistema envia GPS exato e prontuário de{" "}
                        <strong>
                          {
                            selectedPortador?.nome ||
                            "Assistido"
                          }
                        </strong>
                        .
                      </p>

                      <div
                        style={{
                          display:
                            "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                          gap: 14,
                          marginBottom:
                            20,
                        }}
                      >
                        {[
                          {
                            nome:
                              "Polícia Militar",
                            fone:
                              "190",
                            emoji:
                              "🚓",
                            desc:
                              "Busca & Resgate",
                          },

                          {
                            nome:
                              "SAMU",
                            fone:
                              "192",
                            emoji:
                              "🚑",
                            desc:
                              "Urgência Médica",
                          },

                          {
                            nome:
                              "Corpo de Bombeiros",
                            fone:
                              "193",
                            emoji:
                              "🚒",
                            desc:
                              "Primeiros Socorros",
                          },
                        ].map(
                          (a) => (
                            <button
                              key={
                                a.fone
                              }
                              type="button"
                              onClick={() =>
                                handleEmergency(
                                  a.nome,
                                  a.fone
                                )
                              }
                              className={
                                styles.btnCallAuthorities
                              }
                              style={{
                                flexDirection:
                                  "column",
                                padding:
                                  "18px 12px",
                                gap: 6,
                              }}
                            >
                              <span
                                style={{
                                  fontSize:
                                    "1.6rem",
                                }}
                              >
                                {
                                  a.emoji
                                }
                              </span>

                              <span>
                                {
                                  a.nome
                                }{" "}
                                (
                                {
                                  a.fone
                                }
                                )
                              </span>

                              <span
                                style={{
                                  fontSize:
                                    "0.75rem",
                                  opacity:
                                    0.9,
                                }}
                              >
                                {
                                  a.desc
                                }
                              </span>
                            </button>
                          )
                        )}
                      </div>

                      <div
                        style={{
                          background:
                            "rgba(255,255,255,0.7)",
                          padding:
                            "12px 16px",
                          borderRadius:
                            10,
                          border:
                            "1px solid #fca5a5",
                          fontSize:
                            "0.83rem",
                          color:
                            "#7f1d1d",
                          textAlign:
                            "left",
                        }}
                      >
                        📍{" "}
                        <strong>
                          GPS Pronto para Envio:
                        </strong>{" "}
                        Lat: -23.5505, Long:
                        -46.6333 | Precisão: 3m
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}

        {/* ================================================================ */}
        {/* VIEW: ADMINISTRADOR                                              */}
        {/* ================================================================ */}

        {user.role ===
          "administrador" && (
            <AdminPanel
              addToast={addToast}
              portadoresGlobais={portadores}
              refreshPortadores={carregarPortadoresDoServidor}
            />
          )}
      </main>

      {/* ================================================================ */}
      {/* MODAIS                                                           */}
      {/* ================================================================ */}

      {/* MODAL: VINCULAR PORTADOR */}

      {showAttachModal && (
        <div
          className={
            styles.modalOverlay
          }
          onClick={() =>
            setShowAttachModal(
              false
            )
          }
        >
          <div
            className={
              styles.modalCard
            }
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              className={
                styles.modalHeader
              }
            >
              <h3
                style={{
                  fontSize:
                    "1.25rem",
                  fontWeight:
                    800,
                  color:
                    "#0f4c5c",
                }}
              >
                ➕ Vincular Novo Portador
              </h3>

              <button
                className={
                  styles.closeModalBtn
                }
                onClick={() =>
                  setShowAttachModal(
                    false
                  )
                }
              >
                ✕
              </button>
            </div>

            <p
              style={{
                color:
                  "#64748b",
                fontSize:
                  "0.88rem",
                marginBottom:
                  16,
              }}
            >
              Selecione um portador disponível
              para adicionar ao seu acompanhamento:
            </p>

            {disponiveis.length >
              0 ? (
              <div
                style={{
                  display:
                    "flex",
                  flexDirection:
                    "column",
                  gap: 12,
                }}
              >
                {disponiveis.map(
                  (c) => (
                    <div
                      key={
                        c.id
                      }
                      style={{
                        display:
                          "flex",
                        alignItems:
                          "center",
                        justifyContent:
                          "space-between",
                        padding: 14,
                        background:
                          "#f8fafc",
                        border:
                          "1.5px solid #e2e8f0",
                        borderRadius:
                          12,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontWeight:
                              700,
                            color:
                              "#0f4c5c",
                          }}
                        >
                          {
                            c.nome
                          }{" "}
                          (
                          {
                            c.idade
                          }
                          )
                        </div>

                        <div
                          style={{
                            fontSize:
                              "0.78rem",
                            color:
                              "#64748b",
                          }}
                        >
                          {
                            c.condicao
                          } •{" "}
                          {
                            c.cidade
                          }
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleVincular(
                            c
                          )
                        }
                        className="btn-primary"
                        style={{
                          padding:
                            "8px 14px",
                          fontSize:
                            "0.85rem",
                        }}
                      >
                        Conectar
                      </button>
                    </div>
                  )
                )}
              </div>
            ) : (
              <p
                style={{
                  color:
                    "#64748b",
                  textAlign:
                    "center",
                  padding:
                    "20px 0",
                }}
              >
                Nenhum portador disponível no
                momento.
              </p>
            )}
          </div>
        </div>
      )}

      {/* MODAL: DESVINCULAR */}

      {showUnbindModal &&
        portadorParaDesvincular && (
          <div
            className={
              styles.modalOverlay
            }
            onClick={() =>
              setShowUnbindModal(
                false
              )
            }
          >
            <div
              className={
                styles.modalCard
              }
              style={{
                textAlign:
                  "center",
                maxWidth: 440,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
            >
              <div
                style={{
                  fontSize:
                    "2.5rem",
                  marginBottom:
                    8,
                }}
              >
                ⚠️
              </div>

              <h3
                style={{
                  fontSize:
                    "1.3rem",
                  fontWeight:
                    800,
                  color:
                    "#991b1b",
                  marginBottom:
                    10,
                }}
              >
                Desvincular{" "}
                {
                  portadorParaDesvincular.nome
                }
                ?
              </h3>

              <p
                style={{
                  color:
                    "#64748b",
                  fontSize:
                    "0.88rem",
                  lineHeight:
                    1.55,
                  marginBottom:
                    22,
                }}
              >
                Você deixará de monitorar a rotina,
                localização e receber alertas de{" "}
                <strong>
                  {
                    portadorParaDesvincular.nome
                  }
                </strong>
                . O usuário ficará disponível para
                novos vínculos.
              </p>

              <div
                style={{
                  display:
                    "grid",
                  gridTemplateColumns:
                    "1fr 1fr",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setShowUnbindModal(
                      false
                    )
                  }
                  className="btn-secondary"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={
                    handleConfirmarDesvinculo
                  }
                  style={{
                    background:
                      "#e11d48",
                    color:
                      "white",
                    border:
                      "none",
                    padding: 12,
                    borderRadius:
                      9999,
                    fontWeight:
                      700,
                    fontSize:
                      "0.9rem",
                    cursor:
                      "pointer",
                  }}
                >
                  Sim, Desvincular
                </button>
              </div>
            </div>
          </div>
        )}

      {/* MODAL: EMERGÊNCIA */}

      {emergencyModal && (
        <div
          className={
            styles.modalOverlay
          }
          onClick={() =>
            setEmergencyModal(
              false
            )
          }
        >
          <div
            className={
              styles.modalCard
            }
            style={{
              textAlign:
                "center",
              maxWidth: 460,
            }}
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              style={{
                fontSize:
                  "3rem",
                marginBottom:
                  8,
              }}
            >
              🚨
            </div>

            <h3
              style={{
                fontSize:
                  "1.35rem",
                fontWeight:
                  900,
                color:
                  "#991b1b",
                marginBottom:
                  8,
              }}
            >
              Acionar{" "}
              {
                emergencyAuth?.nome
              }{" "}
              (
              {
                emergencyAuth?.fone
              }
              )?
            </h3>

            <p
              style={{
                color:
                  "#7f1d1d",
                fontSize:
                  "0.88rem",
                lineHeight:
                  1.5,
                marginBottom:
                  18,
              }}
            >
              Será enviada a{" "}
              <strong>
                localização GPS exata
              </strong>{" "}
              e o prontuário de{" "}
              <strong>
                {
                  selectedPortador?.nome ||
                  "Assistido"
                }
              </strong>
              .
            </p>

            <div
              style={{
                background:
                  "#fff1f2",
                border:
                  "1px solid #fecdd3",
                padding:
                  "10px 14px",
                borderRadius:
                  8,
                fontSize:
                  "0.83rem",
                color:
                  "#991b1b",
                fontWeight:
                  600,
                marginBottom:
                  18,
              }}
            >
              📞 Linha Direta:{" "}
              <strong>
                {
                  emergencyAuth?.fone
                }
              </strong>{" "}
              | GPS:{" "}
              {posicaoAcompanhante
                ? `${posicaoAcompanhante.latitude.toFixed(
                  6
                )}, ${posicaoAcompanhante.longitude.toFixed(
                  6
                )}`
                : "Aguardando localização..."}
            </div>

            <div
              style={{
                display:
                  "grid",
                gridTemplateColumns:
                  "1fr 1fr",
                gap: 10,
              }}
            >
              <button
                type="button"
                onClick={() =>
                  setEmergencyModal(
                    false
                  )
                }
                className="btn-secondary"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={
                  handleConfirmEmergency
                }
                className={
                  styles.btnCallAuthorities
                }
                style={{
                  padding: 12,
                  width:
                    "100%",
                }}
              >
                Confirmar e Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PAUSA GUIADA */}

      {pauseModal && (
        <BreathingExercise
          onClose={() =>
            setPauseModal(false)
          }
        />
      )}

      {/* MODAL: CHAMAR ACOMPANHANTE */}

      {callCareModal && (
        <div
          className={
            styles.modalOverlay
          }
          onClick={() =>
            setCallCareModal(
              false
            )
          }
        >
          <div
            className={
              styles.modalCard
            }
            style={{
              textAlign:
                "center",
              maxWidth: 440,
            }}
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              style={{
                fontSize:
                  "3rem",
                marginBottom:
                  8,
              }}
            >
              📢
            </div>

            <h3
              style={{
                fontSize:
                  "1.35rem",
                fontWeight:
                  800,
                color:
                  "#0f4c5c",
                marginBottom:
                  8,
              }}
            >
              Chamar Acompanhante
            </h3>

            <p
              style={{
                color:
                  "#64748b",
                fontSize:
                  "0.9rem",
                lineHeight:
                  1.6,
                marginBottom:
                  20,
              }}
            >
              Isso envia um alerta sonoro e sua
              localização atual para o celular do seu
              acompanhante.
            </p>

            <div
              style={{
                display:
                  "grid",
                gridTemplateColumns:
                  "1fr 1fr",
                gap: 10,
              }}
            >
              <button
                type="button"
                onClick={() =>
                  setCallCareModal(
                    false
                  )
                }
                className="btn-secondary"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => {
                  handleMensagemRapida(
                    "Pode vir até aqui? 🚨 Preciso de você agora!"
                  );

                  setCallCareModal(
                    false
                  );

                  addToast(
                    "📢",
                    "Acompanhante notificado!",
                    "Um alerta foi enviado com sua localização.",
                    "#d97724"
                  );
                }}
                style={{
                  background:
                    "#0e7490",
                  color:
                    "white",
                  border:
                    "none",
                  padding: 12,
                  borderRadius:
                    9999,
                  fontWeight:
                    700,
                  fontSize:
                    "0.9rem",
                  cursor:
                    "pointer",
                }}
              >
                Enviar Chamado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
