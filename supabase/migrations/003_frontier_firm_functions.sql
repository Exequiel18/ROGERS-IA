-- Funciones RPC para Frontier Firm

-- Función para actualizar ROI cuando se cierra una venta
CREATE OR REPLACE FUNCTION update_roi_on_sale(
  p_user_id UUID,
  p_period_start DATE,
  p_revenue DECIMAL,
  p_ventas INTEGER
)
RETURNS void AS $$
BEGIN
  INSERT INTO roi_tracking (
    user_id,
    period_start,
    period_end,
    revenue,
    ventas_cerradas
  )
  VALUES (
    p_user_id,
    p_period_start,
    (p_period_start + INTERVAL '1 month' - INTERVAL '1 day')::DATE,
    p_revenue,
    p_ventas
  )
  ON CONFLICT (user_id, period_start) 
  DO UPDATE SET
    revenue = roi_tracking.revenue + p_revenue,
    ventas_cerradas = roi_tracking.ventas_cerradas + p_ventas,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar ROI cuando se genera un lead
CREATE OR REPLACE FUNCTION update_roi_on_lead(
  p_user_id UUID,
  p_period_start DATE,
  p_leads INTEGER
)
RETURNS void AS $$
BEGIN
  INSERT INTO roi_tracking (
    user_id,
    period_start,
    period_end,
    leads_generados
  )
  VALUES (
    p_user_id,
    p_period_start,
    (p_period_start + INTERVAL '1 month' - INTERVAL '1 day')::DATE,
    p_leads
  )
  ON CONFLICT (user_id, period_start) 
  DO UPDATE SET
    leads_generados = roi_tracking.leads_generados + p_leads,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Función para obtener métricas agregadas
CREATE OR REPLACE FUNCTION get_aggregated_metrics(
  p_user_id UUID,
  p_hours INTEGER DEFAULT 24
)
RETURNS TABLE (
  total_revenue DECIMAL,
  total_sales INTEGER,
  total_leads INTEGER,
  avg_conversion_rate DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(CASE WHEN m.metric_type = 'ventas' THEN m.value ELSE 0 END), 0) as total_revenue,
    COUNT(CASE WHEN m.metric_type = 'conversiones' THEN 1 END)::INTEGER as total_sales,
    COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END)::INTEGER as total_leads,
    CASE 
      WHEN COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END) > 0 
      THEN (COUNT(CASE WHEN m.metric_type = 'conversiones' THEN 1 END)::DECIMAL / 
            COUNT(CASE WHEN m.metric_type = 'leads' THEN 1 END) * 100)
      ELSE 0
    END as avg_conversion_rate
  FROM real_time_metrics m
  WHERE m.user_id = p_user_id
    AND m.timestamp >= NOW() - (p_hours || ' hours')::INTERVAL;
END;
$$ LANGUAGE plpgsql;












