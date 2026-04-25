import LogoBlanco from "@/assets/LogoBlanco.png";

export default function Welcome() {
    return (
        <div className="min-h-[calc(100vh-120px)] text-white">
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-md shadow-xl overflow-hidden">
                    <div className="p-8 md:p-10 grid md:grid-cols-2 gap-10 items-center">
                        <div className="cursor-default select-none">
                            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                                Bienvenido a <span className="text-white/90">Compers</span>
                            </h1>
                            <p className="mt-4 text-white/70 text-lg">
                                Selecciona una opción del menú para comenzar.
                            </p>

                            <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-950/35 px-4 py-3">
                                <div className="text-sm font-semibold text-emerald-200">
                                    Buenas prácticas
                                </div>
                                <div className="text-sm text-white/75 mt-1">
                                    No compartas tu contraseña. Cierra sesión si usas un equipo compartido.
                                </div>
                            </div>
                        </div>

                        <div className="cursor-default select-none">
                            <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-6">
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-16 rounded-xl grid place-items-center">
                                        <img src={LogoBlanco} alt="Compers" />
                                    </div>
                                    <div>
                                        <div className="text-4xl font-black tracking-wide"><h4>COMPERS</h4></div>
                                        <div className="text-white/70 tracking-widest text-sm mt-1">
                                            ALUMINIO, VIDRIO Y HERRAJES
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 h-px bg-white/30"></div>

                                <div className="mt-6 text-sm text-white/70 leading-relaxed">
                                    Este panel está diseñado para operación interna: administración, control y
                                    seguimiento de módulos.{" "}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-8 grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-md shadow-xl p-6">
                        <div className="cursor-default select-none">
                            <h2 className="text-xl font-bold">¿Qué puedes hacer aquí?</h2>
                            <p className="text-white/65 mt-1">
                                Vista general de los módulos disponibles (solo informativo).
                            </p>
                        </div>

                        <div className="mt-5 grid sm:grid-cols-2 gap-4">
                            {[
                                { icon: "📦", title: "Inventario", desc: "Registro y control de herrajes, aluminio y accesorios." },
                                { icon: "🧾", title: "Cotizaciones", desc: "Gestión y seguimiento de solicitudes internas." },
                                { icon: "👤", title: "Clientes", desc: "Consulta de información y datos generales." },
                                { icon: "📊", title: "Reportes", desc: "Visualización de datos operativos (resumen)." },
                            ].map((c) => (
                                <div
                                    key={c.title}
                                    className="rounded-2xl border border-white/10 bg-slate-950/30 p-4 cursor-default select-none"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-black/40 border border-white/10 grid place-items-center">
                                            {c.icon}
                                        </div>
                                        <div className="font-semibold">{c.title}</div>
                                    </div>
                                    <p className="text-sm text-white/70 mt-2">{c.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-md shadow-xl p-6">
                        <div className="cursor-default select-none">
                            <h2 className="text-xl font-bold">Guía rápida</h2>

                            <ol className="mt-3 space-y-2 text-white/75 text-sm">
                                {[
                                    "Abre el menú lateral.",
                                    "Elige un módulo para continuar.",
                                    "Consulta o captura información.",
                                ].map((t, i) => (
                                    <li key={t} className="flex gap-3">
                                        <span className="mt-0.5 h-5 w-5 rounded-full bg-black/40 border border-white/10 grid place-items-center text-xs">
                                            {i + 1}
                                        </span>
                                        <span>{t}</span>
                                    </li>
                                ))}
                            </ol>

                            <div className="mt-6 h-px bg-white/30"></div>

                            <div className="mt-6">
                                <h3 className="font-semibold">Entorno</h3>
                                <div className="mt-3 space-y-2 text-sm text-white/75">
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/60">Versión</span>
                                        <span className="font-medium">v1.0.0</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/60">Ambiente</span>
                                        <span className="font-medium">Desarrollo</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/60">Última actualización</span>
                                        <span className="font-medium">2025-12-26</span>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/30 p-4 text-sm text-white/70">
                                    <div className="font-semibold text-white/80">Tip</div>
                                    <div className="mt-1">
                                        Evita compartir capturas con datos sensibles visibles.
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 text-center text-xs text-white/50">
                                © ComperS — Uso interno
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

