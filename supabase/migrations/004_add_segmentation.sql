-- Agregar campo de segmentación a clients si no existe
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'clients' AND column_name = 'segmento'
  ) THEN
    ALTER TABLE clients ADD COLUMN segmento VARCHAR(50);
    
    -- Crear índice para búsquedas por segmento
    CREATE INDEX IF NOT EXISTS idx_clients_segmento ON clients(segmento);
    
    -- Comentario
    COMMENT ON COLUMN clients.segmento IS 'Segmento del lead: Interesado, Pago Fallido, Calificado, En Nurturing, Listo para Cierre, Descartado';
  END IF;
END $$;












