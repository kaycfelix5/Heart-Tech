(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/app/components/MapaLocalizacao.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MapaLocalizacao
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$MapContainer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/MapContainer.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$TileLayer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/TileLayer.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Marker$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Marker.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Circle.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Popup.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Polyline$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/Polyline.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-leaflet/lib/hooks.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/leaflet/dist/leaflet-src.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
/* ================================================================ */ /* AJUSTAR MAPA                                                     */ /* ================================================================ */ function AjustarMapa(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(8);
    if ($[0] !== "2e7cfe328088368374dc6c1420ed829ea3db69ce1d6dd0a1965d0eb02f3a3ca9") {
        for(let $i = 0; $i < 8; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "2e7cfe328088368374dc6c1420ed829ea3db69ce1d6dd0a1965d0eb02f3a3ca9";
    }
    const { latitude, longitude, companionLatitude, companionLongitude } = t0;
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"])();
    let t1;
    let t2;
    if ($[1] !== companionLatitude || $[2] !== companionLongitude || $[3] !== latitude || $[4] !== longitude || $[5] !== map) {
        t1 = ({
            "AjustarMapa[useEffect()]": ()=>{
                const pontos = [];
                const lat = Number(latitude);
                const lon = Number(longitude);
                const clat = Number(companionLatitude);
                const clon = Number(companionLongitude);
                if (Number.isFinite(lat) && Number.isFinite(lon)) {
                    pontos.push([
                        lat,
                        lon
                    ]);
                }
                if (Number.isFinite(clat) && Number.isFinite(clon)) {
                    pontos.push([
                        clat,
                        clon
                    ]);
                }
                if (pontos.length === 1) {
                    map.setView(pontos[0], 17);
                }
                if (pontos.length === 2) {
                    map.fitBounds(pontos, {
                        padding: [
                            50,
                            50
                        ]
                    });
                }
            }
        })["AjustarMapa[useEffect()]"];
        t2 = [
            map,
            latitude,
            longitude,
            companionLatitude,
            companionLongitude
        ];
        $[1] = companionLatitude;
        $[2] = companionLongitude;
        $[3] = latitude;
        $[4] = longitude;
        $[5] = map;
        $[6] = t1;
        $[7] = t2;
    } else {
        t1 = $[6];
        t2 = $[7];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t1, t2);
    return null;
}
_s(AjustarMapa, "IoceErwr5KVGS9kN4RQ1bOkYMAg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$hooks$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMap"]
    ];
});
_c = AjustarMapa;
/* ================================================================ */ /* ÍCONE ACOMPANHANTE                                               */ /* ================================================================ */ const companionIcon = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
    html: `
    <div
      style="
        width:42px;
        height:42px;
        border-radius:50%;
        background:#0e7490;
        border:4px solid white;
        box-shadow:0 3px 12px rgba(15,76,92,.32);
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:21px;
      "
    >
      🏠
    </div>
  `,
    className: "",
    iconSize: [
        42,
        42
    ],
    iconAnchor: [
        21,
        21
    ],
    popupAnchor: [
        0,
        -21
    ]
});
/* ================================================================ */ /* ÍCONE PORTADOR                                                   */ /* ================================================================ */ const portadorIcon = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$leaflet$2f$dist$2f$leaflet$2d$src$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].divIcon({
    html: `
    <div
      style="
        width:42px;
        height:42px;
        border-radius:50%;
        background:#169868;
        border:4px solid white;
        box-shadow:0 3px 12px rgba(15,76,92,.32);
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:21px;
      "
    >
      🌟
    </div>
  `,
    className: "",
    iconSize: [
        42,
        42
    ],
    iconAnchor: [
        21,
        21
    ],
    popupAnchor: [
        0,
        -21
    ]
});
function MapaLocalizacao(t0) {
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(49);
    if ($[0] !== "2e7cfe328088368374dc6c1420ed829ea3db69ce1d6dd0a1965d0eb02f3a3ca9") {
        for(let $i = 0; $i < 49; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "2e7cfe328088368374dc6c1420ed829ea3db69ce1d6dd0a1965d0eb02f3a3ca9";
    }
    const { latitude, longitude, companionLatitude, companionLongitude, geofence: t1, portadorNome: t2 } = t0;
    const geofence = t1 === undefined ? 150 : t1;
    const portadorNome = t2 === undefined ? "Portador" : t2;
    const lat = Number(latitude);
    const lon = Number(longitude);
    const clat = Number(companionLatitude);
    const clon = Number(companionLongitude);
    let t3;
    if ($[1] !== lat || $[2] !== lon) {
        t3 = Number.isFinite(lat) && Number.isFinite(lon);
        $[1] = lat;
        $[2] = lon;
        $[3] = t3;
    } else {
        t3 = $[3];
    }
    const temPortador = t3;
    let t4;
    if ($[4] !== clat || $[5] !== clon) {
        t4 = Number.isFinite(clat) && Number.isFinite(clon);
        $[4] = clat;
        $[5] = clon;
        $[6] = t4;
    } else {
        t4 = $[6];
    }
    const temAcompanhante = t4;
    const centerLat = temAcompanhante ? clat : lat;
    const centerLon = temAcompanhante ? clon : lon;
    if (!Number.isFinite(centerLat) || !Number.isFinite(centerLon)) {
        let t5;
        if ($[7] === Symbol.for("react.memo_cache_sentinel")) {
            t5 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    height: 380,
                    width: "100%",
                    borderRadius: 16,
                    overflow: "hidden",
                    background: "linear-gradient(135deg,#eff6ff,#f8fafc)",
                    border: "1px solid #dbeafe",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 10,
                    color: "#64748b",
                    textAlign: "center",
                    padding: 20
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: "3rem"
                        },
                        children: "📡"
                    }, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 193,
                        columnNumber: 10
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        style: {
                            color: "#334155"
                        },
                        children: "Aguardando sinal de GPS..."
                    }, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 195,
                        columnNumber: 20
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        style: {
                            fontSize: "0.85rem"
                        },
                        children: "Permita a localização no navegador e aguarde a posição."
                    }, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 197,
                        columnNumber: 47
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                lineNumber: 178,
                columnNumber: 12
            }, this);
            $[7] = t5;
        } else {
            t5 = $[7];
        }
        return t5;
    }
    let t5;
    if ($[8] !== clat || $[9] !== clon || $[10] !== lat || $[11] !== lon || $[12] !== temAcompanhante || $[13] !== temPortador) {
        t5 = temAcompanhante && temPortador ? [
            [
                clat,
                clon
            ],
            [
                lat,
                lon
            ]
        ] : [];
        $[8] = clat;
        $[9] = clon;
        $[10] = lat;
        $[11] = lon;
        $[12] = temAcompanhante;
        $[13] = temPortador;
        $[14] = t5;
    } else {
        t5 = $[14];
    }
    const linha = t5;
    let t6;
    if ($[15] === Symbol.for("react.memo_cache_sentinel")) {
        t6 = {
            width: "100%",
            height: 380,
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid #cbd5e1",
            boxShadow: "0 8px 25px rgba(15,23,42,.08)"
        };
        $[15] = t6;
    } else {
        t6 = $[15];
    }
    let t7;
    if ($[16] !== centerLat || $[17] !== centerLon) {
        t7 = [
            centerLat,
            centerLon
        ];
        $[16] = centerLat;
        $[17] = centerLon;
        $[18] = t7;
    } else {
        t7 = $[18];
    }
    let t8;
    let t9;
    if ($[19] === Symbol.for("react.memo_cache_sentinel")) {
        t8 = {
            width: "100%",
            height: "100%"
        };
        t9 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$TileLayer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TileLayer"], {
            attribution: "\xA9 OpenStreetMap contributors",
            url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 250,
            columnNumber: 10
        }, this);
        $[19] = t8;
        $[20] = t9;
    } else {
        t8 = $[19];
        t9 = $[20];
    }
    let t10;
    if ($[21] !== companionLatitude || $[22] !== companionLongitude || $[23] !== latitude || $[24] !== longitude) {
        t10 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AjustarMapa, {
            latitude: latitude,
            longitude: longitude,
            companionLatitude: companionLatitude,
            companionLongitude: companionLongitude
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 259,
            columnNumber: 11
        }, this);
        $[21] = companionLatitude;
        $[22] = companionLongitude;
        $[23] = latitude;
        $[24] = longitude;
        $[25] = t10;
    } else {
        t10 = $[25];
    }
    let t11;
    if ($[26] !== clat || $[27] !== clon || $[28] !== geofence || $[29] !== temAcompanhante) {
        t11 = temAcompanhante && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Circle"], {
            center: [
                clat,
                clon
            ],
            radius: Number(geofence) || 150,
            pathOptions: {
                color: "#0e7490",
                fillColor: "#0e7490",
                fillOpacity: 0.12,
                weight: 2
            },
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Popup"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: "Cerca Virtual"
                    }, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 275,
                        columnNumber: 15
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 275,
                        columnNumber: 45
                    }, this),
                    "Limite: ",
                    Number(geofence) || 150,
                    " metros"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                lineNumber: 275,
                columnNumber: 8
            }, this)
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 270,
            columnNumber: 30
        }, this);
        $[26] = clat;
        $[27] = clon;
        $[28] = geofence;
        $[29] = temAcompanhante;
        $[30] = t11;
    } else {
        t11 = $[30];
    }
    let t12;
    if ($[31] !== clat || $[32] !== clon || $[33] !== temAcompanhante) {
        t12 = temAcompanhante && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Marker$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Marker"], {
            position: [
                clat,
                clon
            ],
            icon: companionIcon,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Popup"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: "🏠 Você"
                    }, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 286,
                        columnNumber: 90
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 286,
                        columnNumber: 114
                    }, this),
                    "Localização do acompanhante",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 286,
                        columnNumber: 147
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                        children: [
                            "Latitude: ",
                            clat.toFixed(6),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                                lineNumber: 286,
                                columnNumber: 187
                            }, this),
                            "Longitude: ",
                            clon.toFixed(6)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 286,
                        columnNumber: 153
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                lineNumber: 286,
                columnNumber: 83
            }, this)
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 286,
            columnNumber: 30
        }, this);
        $[31] = clat;
        $[32] = clon;
        $[33] = temAcompanhante;
        $[34] = t12;
    } else {
        t12 = $[34];
    }
    let t13;
    if ($[35] !== lat || $[36] !== lon || $[37] !== portadorNome || $[38] !== temPortador) {
        t13 = temPortador && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Marker$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Marker"], {
            position: [
                lat,
                lon
            ],
            icon: portadorIcon,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Popup$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Popup"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: [
                            "🌟 ",
                            portadorNome
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 296,
                        columnNumber: 83
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 296,
                        columnNumber: 117
                    }, this),
                    "Localização do portador",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 296,
                        columnNumber: 146
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                        children: [
                            "Latitude: ",
                            lat.toFixed(6),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                                lineNumber: 296,
                                columnNumber: 185
                            }, this),
                            "Longitude: ",
                            lon.toFixed(6)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/MapaLocalizacao.jsx",
                        lineNumber: 296,
                        columnNumber: 152
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                lineNumber: 296,
                columnNumber: 76
            }, this)
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 296,
            columnNumber: 26
        }, this);
        $[35] = lat;
        $[36] = lon;
        $[37] = portadorNome;
        $[38] = temPortador;
        $[39] = t13;
    } else {
        t13 = $[39];
    }
    let t14;
    if ($[40] !== linha) {
        t14 = linha.length === 2 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$Polyline$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Polyline"], {
            positions: linha,
            pathOptions: {
                color: "#64748b",
                weight: 3,
                dashArray: "8 8"
            }
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 307,
            columnNumber: 33
        }, this);
        $[40] = linha;
        $[41] = t14;
    } else {
        t14 = $[41];
    }
    let t15;
    if ($[42] !== t10 || $[43] !== t11 || $[44] !== t12 || $[45] !== t13 || $[46] !== t14 || $[47] !== t7) {
        t15 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            style: t6,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$leaflet$2f$lib$2f$MapContainer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MapContainer"], {
                center: t7,
                zoom: 16,
                scrollWheelZoom: true,
                style: t8,
                children: [
                    t9,
                    t10,
                    t11,
                    t12,
                    t13,
                    t14
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/MapaLocalizacao.jsx",
                lineNumber: 319,
                columnNumber: 27
            }, this)
        }, void 0, false, {
            fileName: "[project]/app/components/MapaLocalizacao.jsx",
            lineNumber: 319,
            columnNumber: 11
        }, this);
        $[42] = t10;
        $[43] = t11;
        $[44] = t12;
        $[45] = t13;
        $[46] = t14;
        $[47] = t7;
        $[48] = t15;
    } else {
        t15 = $[48];
    }
    return t15;
}
_c1 = MapaLocalizacao;
var _c, _c1;
__turbopack_context__.k.register(_c, "AjustarMapa");
__turbopack_context__.k.register(_c1, "MapaLocalizacao");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/components/MapaLocalizacao.jsx [app-client] (ecmascript, next/dynamic entry)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/components/MapaLocalizacao.jsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=app_components_MapaLocalizacao_jsx_0_v7tzs._.js.map