pressure_ratio_spec <- list(
  protocol_version = "0.8.10-r2",
  raw_features = c("error_over_band_signed", "log_reserve_x", "log_reserve_y", "log_capacity_input_initial_fraction_x", "log_capacity_input_initial_fraction_y", "log_adverse_order_initial_fraction_x", "log_adverse_order_initial_fraction_y", "capacity_fraction", "capacity_reference_initial", "depth_scale", "order_proportional", "panic_enabled", "adaptive_lp", "lp_withdrawn_by_landmark", "panic_fired_at_landmark", "shock_magnitude", "band_tolerance", "observed_signed_net_buy_pressure", "realized_adverse_flow_fraction"),
  continuous_features = c("error_over_band_signed", "log_reserve_x", "log_reserve_y", "log_capacity_input_initial_fraction_x", "log_capacity_input_initial_fraction_y", "log_adverse_order_initial_fraction_x", "log_adverse_order_initial_fraction_y", "capacity_fraction", "depth_scale", "shock_magnitude", "band_tolerance", "observed_signed_net_buy_pressure", "realized_adverse_flow_fraction", "log1p_R_realized"),
  categorical_features = c("capacity_reference_initial", "order_proportional", "panic_enabled", "adaptive_lp", "lp_withdrawn_by_landmark", "panic_fired_at_landmark", "zero_capacity_realized"),
  model = list(max_iterations = 100),
  bootstrap = list(
    rng_seed = 20611129,
    resamples = 2000
  )
)
