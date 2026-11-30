#!/usr/bin/env Rscript

args <- commandArgs(trailingOnly = TRUE)
if (length(args) < 1 || length(args) > 2) {
  stop("Usage: Rscript analyze_realized_flow_pressure_prediction.R RUN_DIRECTORY [OUTPUT_DIRECTORY]")
}
run_dir <- normalizePath(args[[1]], mustWork = TRUE)
out_dir <- if (length(args) == 2) args[[2]] else run_dir
dir.create(out_dir, recursive = TRUE, showWarnings = FALSE)

sha256 <- function(path) {
  out <- system2("sha256sum", shQuote(path), stdout = TRUE)
  strsplit(out[[1]], " ")[[1]][[1]]
}
source(file.path(run_dir, "pressure_ratio_prediction_spec.R"), local = TRUE)
spec <- pressure_ratio_spec
cases_path <- file.path(run_dir, "prediction_cases.csv.gz")
cases_connection <- gzfile(cases_path, open = "rt")
cases <- read.csv(cases_connection, stringsAsFactors = FALSE,
                  check.names = FALSE, na.strings = c("", "NA"))
close(cases_connection)
training <- cases[cases$stage == "model_fitting" & cases$eligible_5tick == 1, , drop = FALSE]
confirmation_all <- cases[cases$stage == "confirmation", , drop = FALSE]
confirmation <- confirmation_all[confirmation_all$eligible_5tick == 1, , drop = FALSE]
if (nrow(training) == 0 || nrow(confirmation) == 0) stop("No eligible cases in a required stage")
if (length(unique(training$post_recovery_departure_5tick)) < 2) {
  stop("The model-fitting sample has only one outcome class; protocol is not estimable")
}

raw_features <- as.character(spec$raw_features)
continuous_features <- as.character(spec$continuous_features)
if (!all(c(raw_features, "log1p_R_realized", "zero_capacity_realized") %in% names(cases))) {
  stop("Feature columns do not match the frozen configuration")
}

# The raw R value remains missing where correction inventory is zero. For the
# augmented model only, encode the transformed ratio as zero alongside its
# explicit zero-capacity indicator.
for (frame_name in c("training", "confirmation")) {
  frame <- get(frame_name)
  frame$log1p_R_realized[is.na(frame$log1p_R_realized)] <- 0
  frame$zero_capacity_realized[is.na(frame$zero_capacity_realized)] <- 1
  assign(frame_name, frame)
}

means <- setNames(numeric(length(continuous_features)), continuous_features)
sds <- means
for (feature in continuous_features) {
  values <- as.numeric(training[[feature]])
  means[[feature]] <- mean(values)
  scale_value <- stats::sd(values)
  if (!is.finite(scale_value) || scale_value == 0) scale_value <- 1
  sds[[feature]] <- scale_value
  training[[feature]] <- (as.numeric(training[[feature]]) - means[[feature]]) / sds[[feature]]
  confirmation[[feature]] <- (as.numeric(confirmation[[feature]]) - means[[feature]]) / sds[[feature]]
}

make_model_data <- function(frame, features) {
  data <- frame[, features, drop = FALSE]
  for (name in names(data)) data[[name]] <- as.numeric(data[[name]])
  data$outcome <- as.integer(frame$post_recovery_departure_5tick)
  data[, c("outcome", features), drop = FALSE]
}

fit_model <- function(frame, features) {
  data <- make_model_data(frame, features)
  formula <- stats::reformulate(features, response = "outcome")
  fit <- suppressWarnings(stats::glm(
    formula, data = data, family = stats::binomial(link = "logit"),
    control = stats::glm.control(maxit = as.integer(spec$model$max_iterations), epsilon = 1e-8)
  ))
  if (!isTRUE(fit$converged)) stop("A frozen logistic model did not converge")
  list(fit = fit, formula = formula, rank = fit$rank, coefficients = stats::coef(fit))
}

features_raw <- raw_features
features_augmented <- c(raw_features, "zero_capacity_realized", "log1p_R_realized")
fit_raw <- fit_model(training, features_raw)
fit_augmented <- fit_model(training, features_augmented)

predict_probability <- function(model, frame, features) {
  data <- frame[, features, drop = FALSE]
  for (name in names(data)) data[[name]] <- as.numeric(data[[name]])
  probability <- as.numeric(stats::predict(model$fit, newdata = data, type = "response"))
  pmin(pmax(probability, 1e-12), 1 - 1e-12)
}

confirmation$p_raw <- predict_probability(fit_raw, confirmation, features_raw)
confirmation$p_augmented <- predict_probability(fit_augmented, confirmation, features_augmented)
y <- as.integer(confirmation$post_recovery_departure_5tick)
confirmation$logloss_raw <- -(y * log(confirmation$p_raw) + (1 - y) * log1p(-confirmation$p_raw))
confirmation$logloss_augmented <- -(y * log(confirmation$p_augmented) + (1 - y) * log1p(-confirmation$p_augmented))
confirmation$brier_raw <- (y - confirmation$p_raw)^2
confirmation$brier_augmented <- (y - confirmation$p_augmented)^2

seed_ids <- sort(unique(confirmation$seed))
per_seed <- do.call(rbind, lapply(seed_ids, function(seed) {
  rows <- confirmation[confirmation$seed == seed, , drop = FALSE]
  data.frame(
    seed = seed, eligible_paths = nrow(rows), departures = sum(as.integer(rows$post_recovery_departure_5tick)),
    logloss_raw = mean(rows$logloss_raw), logloss_augmented = mean(rows$logloss_augmented),
    delta_logloss = mean(rows$logloss_augmented - rows$logloss_raw),
    brier_raw = mean(rows$brier_raw), brier_augmented = mean(rows$brier_augmented),
    delta_brier = mean(rows$brier_augmented - rows$brier_raw)
  )
}))
if (nrow(per_seed) < 2) stop("At least two confirmation seed clusters are required")

set.seed(as.integer(spec$bootstrap$rng_seed))
bootstrap_n <- as.integer(spec$bootstrap$resamples)
bootstrap_values <- matrix(NA_real_, nrow = bootstrap_n, ncol = 6)
colnames(bootstrap_values) <- c("logloss_raw", "logloss_augmented", "delta_logloss", "brier_raw", "brier_augmented", "delta_brier")
for (b in seq_len(bootstrap_n)) {
  idx <- sample.int(nrow(per_seed), nrow(per_seed), replace = TRUE)
  for (metric in colnames(bootstrap_values)) bootstrap_values[b, metric] <- mean(per_seed[[metric]][idx])
}
ci <- function(metric) as.numeric(stats::quantile(bootstrap_values[, metric], c(0.025, 0.975), names = FALSE, type = 7))
means_test <- vapply(colnames(bootstrap_values), function(metric) mean(per_seed[[metric]]), numeric(1))

eligible_count <- nrow(confirmation)
path_count <- nrow(confirmation_all)
coverage <- eligible_count / path_count
summary_rows <- data.frame(
  estimand = c("conditional_five_tick_departure"),
  assigned_confirmation_paths = path_count,
  sustained_recovery_paths = sum(confirmation_all$sustained_return == 1, na.rm = TRUE),
  sustained_recovery_rate = mean(confirmation_all$sustained_return, na.rm = TRUE),
  eligible_paths = eligible_count,
  recovery_coverage = coverage,
  unconditional_five_tick_departures = sum(confirmation_all$unconditional_5tick_departure, na.rm = TRUE),
  unconditional_five_tick_departure_rate = mean(confirmation_all$unconditional_5tick_departure, na.rm = TRUE),
  positive_outcomes = sum(y),
  outcome_rate_among_eligible = mean(y),
  confirmation_seed_clusters = nrow(per_seed),
  logloss_raw = means_test[["logloss_raw"]],
  logloss_raw_ci95_low = ci("logloss_raw")[[1]],
  logloss_raw_ci95_high = ci("logloss_raw")[[2]],
  logloss_augmented = means_test[["logloss_augmented"]],
  logloss_augmented_ci95_low = ci("logloss_augmented")[[1]],
  logloss_augmented_ci95_high = ci("logloss_augmented")[[2]],
  delta_logloss_augmented_minus_raw = means_test[["delta_logloss"]],
  delta_logloss_ci95_low = ci("delta_logloss")[[1]],
  delta_logloss_ci95_high = ci("delta_logloss")[[2]],
  brier_raw = means_test[["brier_raw"]],
  brier_raw_ci95_low = ci("brier_raw")[[1]],
  brier_raw_ci95_high = ci("brier_raw")[[2]],
  brier_augmented = means_test[["brier_augmented"]],
  brier_augmented_ci95_low = ci("brier_augmented")[[1]],
  brier_augmented_ci95_high = ci("brier_augmented")[[2]],
  delta_brier_augmented_minus_raw = means_test[["delta_brier"]],
  delta_brier_ci95_low = ci("delta_brier")[[1]],
  delta_brier_ci95_high = ci("delta_brier")[[2]],
  zero_capacity_realized_eligible_paths = sum(confirmation$zero_capacity_realized == 1, na.rm = TRUE),
  stringsAsFactors = FALSE
)

cell_ids <- sort(unique(confirmation_all$cell_id))
by_cell <- do.call(rbind, lapply(cell_ids, function(cell_id) {
  all_cell <- confirmation_all[confirmation_all$cell_id == cell_id, , drop = FALSE]
  eligible <- confirmation[confirmation$cell_id == cell_id, , drop = FALSE]
  if (nrow(eligible) == 0) {
    raw_logloss <- augmented_logloss <- delta_logloss <- raw_brier <- augmented_brier <- delta_brier <- NA_real_
    positives <- 0L
  } else {
    outcomes <- as.integer(eligible$post_recovery_departure_5tick)
    raw_logloss <- mean(eligible$logloss_raw)
    augmented_logloss <- mean(eligible$logloss_augmented)
    delta_logloss <- mean(eligible$logloss_augmented - eligible$logloss_raw)
    raw_brier <- mean(eligible$brier_raw)
    augmented_brier <- mean(eligible$brier_augmented)
    delta_brier <- mean(eligible$brier_augmented - eligible$brier_raw)
    positives <- sum(outcomes)
  }
  data.frame(
    cell_id = cell_id,
    depth_scale = all_cell$depth_scale[[1]], capacity_fraction = all_cell$capacity_fraction[[1]],
    capacity_reference = all_cell$capacity_reference[[1]], order_scaling = all_cell$order_scaling[[1]],
    panic_enabled = all_cell$panic_enabled[[1]], adaptive_lp = all_cell$adaptive_lp[[1]],
    shock_log_return = all_cell$shock_log_return[[1]], band_tolerance = all_cell$band_tolerance[[1]],
    assigned_paths = nrow(all_cell), sustained_return_paths = sum(all_cell$sustained_return == 1, na.rm = TRUE),
    eligible_paths = nrow(eligible), recovery_coverage = nrow(eligible) / nrow(all_cell),
    unconditional_five_tick_departures = sum(all_cell$unconditional_5tick_departure, na.rm = TRUE),
    unconditional_five_tick_departure_rate = mean(all_cell$unconditional_5tick_departure, na.rm = TRUE),
    eligible_departures = positives,
    eligible_departure_rate = if (nrow(eligible)) positives / nrow(eligible) else NA_real_,
    logloss_raw = raw_logloss, logloss_augmented = augmented_logloss,
    delta_logloss_augmented_minus_raw = delta_logloss,
    brier_raw = raw_brier, brier_augmented = augmented_brier,
    delta_brier_augmented_minus_raw = delta_brier,
    stringsAsFactors = FALSE
  )
}))

write.csv(summary_rows, file.path(out_dir, "prediction_summary.csv"), row.names = FALSE, na = "")
write.csv(by_cell, file.path(out_dir, "prediction_by_cell.csv"), row.names = FALSE, na = "")
write.csv(per_seed, file.path(out_dir, "prediction_by_seed.csv"), row.names = FALSE, na = "")
write.csv(confirmation[, c("seed", "cell_id", "post_recovery_departure_5tick", "p_raw", "p_augmented",
                           "logloss_raw", "logloss_augmented", "brier_raw", "brier_augmented")],
          file.path(out_dir, "confirmation_predictions.csv"), row.names = FALSE, na = "")

coefficient_rows <- list()
for (model_name in c("raw", "augmented")) {
  model <- if (model_name == "raw") fit_raw else fit_augmented
  values <- model$coefficients
  for (feature in names(values)) {
    base_feature <- sub("^`|`$", "", feature)
    coefficient_rows[[length(coefficient_rows) + 1L]] <- data.frame(
      model = model_name, feature = feature, estimate = unname(values[[feature]]),
      training_mean = if (base_feature %in% names(means)) means[[base_feature]] else 0,
      training_sd = if (base_feature %in% names(sds)) sds[[base_feature]] else 1,
      model_rank = model$rank, converged = isTRUE(model$fit$converged), stringsAsFactors = FALSE
    )
  }
}
coefficients <- do.call(rbind, coefficient_rows)
write.csv(coefficients, file.path(out_dir, "model_coefficients.csv"), row.names = FALSE, na = "")

writeLines(c(
  paste0("protocol=", spec$protocol_version),
  paste0("R=", R.version.string),
  paste0("cases_sha256=", sha256(cases_path)),
  paste0("analyzer_sha256=", sha256(file.path(run_dir, "analyze_realized_flow_pressure_prediction.R"))),
  paste0("eligible_training_paths=", nrow(training)),
  paste0("eligible_confirmation_paths=", nrow(confirmation)),
  paste0("confirmation_seed_clusters=", nrow(per_seed)),
  paste0("zero_capacity_realized_confirmation_paths=", sum(confirmation$zero_capacity_realized == 1, na.rm = TRUE)),
  paste0("primary_decision_met=", ci("delta_logloss")[[2]] < 0),
  paste0("bootstrap_seed=", spec$bootstrap$rng_seed),
  paste0("bootstrap_resamples=", bootstrap_n)
), file.path(out_dir, "analysis_manifest.txt"), useBytes = TRUE)

cat("eligible fitting paths:", nrow(training), "of", sum(cases$stage == "model_fitting"), "\n")
cat("eligible confirmation paths:", nrow(confirmation), "of", path_count, "\n")
cat("mean paired log-loss difference (augmented - raw):", means_test[["delta_logloss"]],
    "95% seed-cluster bootstrap CI", ci("delta_logloss"), "\n")
cat("outputs:", normalizePath(out_dir), "\n")
