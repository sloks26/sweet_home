export const DEFAULT_LEGAL_POLICIES = {
  legalVersion: '2026-12-v1',
  updatedAt: '2026-12-06',
  termsText: `Bienvenido a Sweet Home & Boutique CR. Al navegar y realizar pedidos en nuestra tienda en línea aceptas las siguientes condiciones aplicables en la República de Costa Rica (Ley N.º 7472 de Promoción de la Competencia y Defensa Efectiva del Consumidor):

1. Precios y Moneda: Todos los precios se muestran en colones costarricenses (₡) e incluyen los impuestos de ley aplicables, salvo el costo de envío especificado antes de confirmar el pedido.
2. Confirmación de Pago: Los pedidos realizados por SINPE Móvil o Transferencia Bancaria quedan sujetos a verificación del comprobante oficial. El inventario se reserva por un máximo de 24 horas mientras recibimos tu comprobante.
3. Envíos y Entregas: Despachamos a todo Costa Rica mediante Correos de Costa Rica (2 a 4 días hábiles tras confirmar el pago) o mensajería Express en el GAM (24 a 48 horas hábiles), así como retiro en tienda previa coordinación.
4. Contenido +18: Los artículos de la categoría Bienestar Íntimo están dirigidos estrictamente a personas mayores de 18 años.`,

  privacyText: `En Sweet Home & Boutique CR protegemos tus datos personales conforme a la Ley N.º 8968 (Protección de la Persona frente al Tratamiento de sus Datos Personales — PRODHAB, Costa Rica):

1. Datos que Solicitamos (Minimización): Únicamente pedimos los datos indispensables para procesar, facturar y entregar tu pedido (nombre, teléfono, correo electrónico y dirección de envío cuando no retiras en tienda).
2. Finalidad de Uso: Tus datos se usan exclusivamente para coordinar tu pedido, enviarte el número de guía, verificar pagos y brindarte soporte por nuestros canales oficiales. No vendemos ni compartimos tu información con terceros ajenos al envío de tu paquete.
3. Trazabilidad del Consentimiento: Guardamos fecha, hora y versión de las políticas aceptadas al confirmar formularios o compras como respaldo legal ante consultas del cliente o autoridades.
4. Tus Derechos (Acceso, Rectificación y Eliminación): Puedes solicitar en cualquier momento conocer, corregir o eliminar tus datos escribiendo a nuestro WhatsApp oficial o correo info@sweethomeandboutiquecr.com.`,

  refundsText: `Política de Cambios, Garantías y Reembolsos — Sweet Home & Boutique CR (Costa Rica, Ley N.º 7472):

1. Garantía por Defecto de Fábrica o Daño de Transporte: Cuentas con garantía legal de 30 días naturales en artículos con defecto comprobable de fabricación. Si tu paquete llega dañado o incorrecto, repórtalo dentro de las primeras 48 horas tras recibirlo adjuntando fotografías por nuestro WhatsApp oficial para gestionar reposición o reintegro.
2. Requisitos para Cambios: El producto debe estar nuevo, sin uso, con sus etiquetas, cajas y sellos originales intactos.
3. Excepciones por Higiene y Seguridad (+18 y Cosmética): Por normativa sanitaria e higiene, los productos de Bienestar Íntimo (+18), maquillaje, cuidado facial, vestidos de baño y perfumes abiertos o con el sello roto no admiten devolución ni cambio, salvo defecto de fábrica comprobado.
4. Reembolsos Aprobados: Una vez verificado el caso, el reintegro se realiza por SINPE Móvil o transferencia bancaria a la cuenta del titular en un plazo máximo de 3 a 5 días hábiles.`,

  cookiesText: `Política de Cookies y Almacenamiento del Navegador:

1. Sin Rastreo Publicitario: Actualmente Sweet Home & Boutique CR NO utiliza cookies publicitarias, píxeles de seguimiento (Meta/Facebook Pixel) ni herramientas de análisis de terceros para perfilarte.
2. Almacenamiento Técnico Esencial: Utilizamos únicamente almacenamiento local del navegador (localStorage y sessionStorage) necesario para recordar tu carrito de compras, acelerar la carga de categorías y recordar si confirmaste ser mayor de 18 años, además de una cookie técnica estrictamente necesaria cuando el equipo administrador inicia sesión en el panel privado.
3. Control del Usuario: Puedes borrar estos datos en cualquier momento desde la configuración de tu navegador.`,

  adultGateTitle: 'Bienestar Íntimo (+18)',
  adultGateText:
    'Esta sección contiene artículos destinados exclusivamente a personas mayores de 18 años según la legislación de Costa Rica. Confirma tu mayoría de edad para continuar.',
  adultGateNotice:
    'Tus pedidos se preparan y envían en empaques 100% opacos y discretos, sin logos ni descripciones externas sobre el contenido, garantizando tu absoluta privacidad.'
};

export function mergeLegalPolicies(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LEGAL_POLICIES };
  }
  return {
    legalVersion: raw.legalVersion || DEFAULT_LEGAL_POLICIES.legalVersion,
    updatedAt: raw.updatedAt || DEFAULT_LEGAL_POLICIES.updatedAt,
    termsText: raw.termsText || DEFAULT_LEGAL_POLICIES.termsText,
    privacyText: raw.privacyText || DEFAULT_LEGAL_POLICIES.privacyText,
    refundsText: raw.refundsText || DEFAULT_LEGAL_POLICIES.refundsText,
    cookiesText: raw.cookiesText || DEFAULT_LEGAL_POLICIES.cookiesText,
    adultGateTitle: raw.adultGateTitle || DEFAULT_LEGAL_POLICIES.adultGateTitle,
    adultGateText: raw.adultGateText || DEFAULT_LEGAL_POLICIES.adultGateText,
    adultGateNotice: raw.adultGateNotice || DEFAULT_LEGAL_POLICIES.adultGateNotice
  };
}
