// Código para n8n - Procesa respuesta de IA y prepara para Mercado Pago
// Este código debe ejecutarse en un nodo "Code" de n8n
// No ejecutar en PowerShell - es JavaScript para n8n

// Este código limpia la respuesta de la IA y la prepara para Mercado Pago
const rawOutput = $input.first().json.output || $input.first().json.response || "";

try {
  // Extraemos solo el JSON por si la IA metió texto extra
  const jsonMatch = rawOutput.match(/\{[\s\S]*\}/);
  const data = JSON.parse(jsonMatch[0]);

  return {
    response: data.response,
    hasPurchaseIntent: data.hasPurchaseIntent,
    productName: data.productName || "none",
    amount: Number(data.amount) || 0
  };
} catch (e) {
  // Si algo falla, el flujo sigue pero sin intentar cobrar
  return {
    response: rawOutput,
    hasPurchaseIntent: false,
    productName: "none",
    amount: 0
  };
}














