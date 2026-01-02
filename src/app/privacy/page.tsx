import React from 'react';

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-black text-white p-8">
            <div className="max-w-3xl mx-auto space-y-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                    Política de Privacidad de ROGERS IA
                </h1>

                <p className="text-gray-400">
                    <strong>Última actualización:</strong> 02 de Enero de 2026
                </p>

                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold text-blue-300">1. Introducción</h2>
                    <p className="text-gray-300 leading-relaxed">
                        ROGERS IA ("la Aplicación") ofrece servicios de asistencia automatizada a través de WhatsApp.
                        Respetamos su privacidad y nos comprometemos a proteger sus datos personales.
                    </p>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold text-blue-300">2. Datos que Recopilamos</h2>
                    <p className="text-gray-300">
                        La Aplicación recopila los siguientes datos necesarios para su funcionamiento:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-gray-300">
                        <li>Número de teléfono (identificador de WhatsApp).</li>
                        <li>Historial de mensajes enviados al bot.</li>
                        <li>Datos proporcionados voluntariamente durante la conversación (nombre, consultas, preferencias).</li>
                    </ul>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold text-blue-300">3. Uso de la Información</h2>
                    <p className="text-gray-300">Utilizamos la información para:</p>
                    <ul className="list-disc pl-6 space-y-2 text-gray-300">
                        <li>Proveer respuestas automatizadas mediante Inteligencia Artificial.</li>
                        <li>Gestionar turnos o consultas solicitadas por el usuario.</li>
                        <li>Mejorar la calidad del servicio.</li>
                    </ul>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold text-blue-300">4. Compartir Información</h2>
                    <p className="text-gray-300 leading-relaxed">
                        Sus datos son procesados por nuestros proveedores de infraestructura tecnológica (Meta Platforms, Inc., Supabase, Google LLC) bajo estrictos estándares de seguridad.
                        No vendemos ni alquilamos su información personal a terceros.
                    </p>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold text-blue-300">5. Contacto</h2>
                    <p className="text-gray-300 heading-relaxed">
                        Si tiene preguntas sobre esta política, puede contactarnos a través del canal de WhatsApp oficial de la Aplicación.
                    </p>
                </section>
            </div>
        </div>
    );
}
