-- MIGRACIÓN: Adición de Columnas Financieras para ROI
-- Objetivo: Almacenar comisiones y montos netos para transparencia ROI

ALTER TABLE public.valor_tracking 
ADD COLUMN IF NOT EXISTS comision DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS monto_neto DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tasa_comision DECIMAL(5,4) DEFAULT 0.0350; -- Default 3.5%

COMMENT ON COLUMN public.valor_tracking.comision IS 'Monto deducido por el procesador de pago (ej. Mercado Pago)';
COMMENT ON COLUMN public.valor_tracking.monto_neto IS 'Monto final que ingresa al negocio tras deducciones';
COMMENT ON COLUMN public.valor_tracking.tasa_comision IS 'Porcentaje de comisión aplicado al momento de la transacción';
