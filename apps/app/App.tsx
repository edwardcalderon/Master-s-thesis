import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { requestEmailCode, usesEmailOtp, verifyEmailCode } from "./src/auth";
import { formatCompactUsd, formatUsd, MarketSnapshot, MAX_INGESTION_SKEW_MS, POLL_INTERVAL_MS, POOL_ADDRESS, refreshMarket } from "./src/market";
import { compareOneStepBaselines, getCapacityRatio, LiquidityMode, OrderMode, runScenario, ScenarioResult, scenarioConstants } from "./src/simulation";

type Observation = { at: number; error: number };

const COLORS = {
  canvas: "#F1F3F1",
  paper: "#FFFFFF",
  ink: "#17221E",
  muted: "#596760",
  faint: "#849089",
  line: "#DCE3DE",
  forest: "#1C5A43",
  mint: "#DDF2E8",
  orange: "#BC6E39",
  red: "#B44E48",
  dark: "#142B23",
  darkPanel: "#1B382D",
  lime: "#B8E5AA"
};

const TOLERANCE = 0.003;

function timestampLabel(timestamp: number | null | undefined): string {
  if (!timestamp) return "Waiting for a market update";
  return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .format(new Date(timestamp));
}

function FeedBadge({ label, state }: { label: string; state: string }) {
  const color = state === "live" ? COLORS.forest : state === "stale" ? COLORS.orange : COLORS.faint;
  return (
    <View style={styles.feedBadge} accessibilityLabel={`${label} feed ${state}`}>
      <View style={[styles.feedDot, { backgroundColor: color }]} />
      <Text style={styles.feedBadgeText}>{label} · {state}</Text>
    </View>
  );
}

function StatCard({ label, value, note, accent, basis }: { label: string; value: string; note: string; accent?: boolean; basis: string }) {
  return (
    <View style={[styles.statCard, { flexBasis: basis }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent && styles.statValueAccent]} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={styles.statNote}>{note}</Text>
    </View>
  );
}

function HistoryChart({ observations }: { observations: Observation[] }) {
  const recent = observations.slice(-36);
  const maxError = Math.max(20, ...recent.map((point) => Math.abs(point.error * 10_000)));
  return (
    <View style={styles.chartCard}>
      <View style={styles.cardHeadingRow}>
        <View>
          <Text style={styles.overline}>Price tracking</Text>
          <Text style={styles.cardTitle}>CEX / DEX log-price gap</Text>
        </View>
        <Text style={styles.chartUnit}>basis points</Text>
      </View>
      <View style={styles.chart} accessibilityLabel="Recent session history of the CEX and DEX price tracking gap">
        <View style={[styles.chartGuide, { top: "25%" }]} />
        <View style={[styles.chartGuide, { top: "50%" }]} />
        <View style={[styles.chartGuide, { top: "75%" }]} />
        {recent.length > 0 ? recent.map((point, index) => {
          const magnitude = Math.abs(point.error * 10_000);
          const height = Math.max(5, Math.min(96, (magnitude / maxError) * 96));
          const color = Math.abs(point.error) <= TOLERANCE ? COLORS.forest : COLORS.orange;
          return <View key={`${point.at}-${index}`} style={styles.chartBarSlot}>
            <View style={[styles.chartBar, { height: `${height}%`, backgroundColor: color }]} />
          </View>;
        }) : <View style={styles.chartEmpty}>
          <Text style={styles.chartEmptyText}>The chart fills as live samples arrive every 30 seconds.</Text>
        </View>}
      </View>
      <View style={styles.chartFooter}>
        <Text style={styles.chartAxis}>{recent.length ? `${recent.length} session samples` : "No samples yet"}</Text>
        <Text style={styles.chartAxis}>Tolerance band ±{(TOLERANCE * 10_000).toFixed(0)} bps</Text>
      </View>
    </View>
  );
}

function ToggleChoice({
  label,
  selected,
  onPress
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.choice, selected && styles.choiceSelected]}
    >
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

function App() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const isNarrow = width < 560;
  const [market, setMarket] = useState<MarketSnapshot | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [premiumVisible, setPremiumVisible] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpRequestId, setOtpRequestId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [verifiedUntil, setVerifiedUntil] = useState(0);
  const [resendAfter, setResendAfter] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const [scenarioBusy, setScenarioBusy] = useState(false);
  const [scenarioError, setScenarioError] = useState("");
  const [orderMode, setOrderMode] = useState<OrderMode>("fixed-size");
  const [liquidityMode, setLiquidityMode] = useState<LiquidityMode>("shallow");
  const [scenarioSeed, setScenarioSeed] = useState(20261129);
  const [scenario, setScenario] = useState<ScenarioResult | null>(null);
  const marketRef = useRef<MarketSnapshot | null>(null);
  const requestingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (requestingRef.current) return;
    requestingRef.current = true;
    setRefreshing(true);
    try {
      const next = await refreshMarket(marketRef.current);
      marketRef.current = next;
      setMarket(next);
      const joined = next.cex && next.dex
        && next.cexState === "live"
        && next.dexState === "live"
        && Math.abs(next.cex.receivedAt - next.dex.receivedAt) <= MAX_INGESTION_SKEW_MS;
      if (joined && next.cex && next.dex) {
        setObservations((previous) => [...previous, {
          at: Date.now(),
          error: Math.log(next.dex!.priceUsd / next.cex!.price)
        }]);
      }
    } finally {
      requestingRef.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = setInterval(() => { void refresh(); }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    if (!otpSent || !premiumVisible) return;
    const interval = setInterval(() => setClock(Date.now()), 1_000);
    return () => clearInterval(interval);
  }, [otpSent, premiumVisible]);

  useEffect(() => {
    if (!verifiedUntil) return;
    const timeout = setTimeout(() => {
      setVerifiedEmail("");
      setVerifiedUntil(0);
      setScenario(null);
    }, Math.max(0, verifiedUntil - Date.now()));
    return () => clearTimeout(timeout);
  }, [verifiedUntil]);

  const joinSkew = market?.cex && market.dex
    ? Math.abs(market.cex.receivedAt - market.dex.receivedAt)
    : Number.POSITIVE_INFINITY;
  const inputsJoined = market?.cex && market.dex
    && market.cexState === "live"
    && market.dexState === "live"
    && joinSkew <= MAX_INGESTION_SKEW_MS;
  const trackingError = inputsJoined && market?.cex && market.dex
    ? Math.log(market.dex.priceUsd / market.cex.price)
    : null;
  const errorBps = trackingError === null ? null : trackingError * 10_000;
  const turnover = market?.dex && market.dex.liquidityUsd > 0
    ? market.dex.volume24hUsd / market.dex.liquidityUsd
    : null;
  const capacityRatio = inputsJoined && market?.cex && market.dex
    ? getCapacityRatio(market.dex.priceUsd, market.cex.price, market.dex.liquidityUsd)
    : null;
  const historyState = useMemo(() => {
    let inBandTicks = 0;
    let returnIndex = -1;
    let reexitCount = 0;
    let outsideSinceRecovery = false;
    observations.forEach((observation, index) => {
      if (Math.abs(observation.error) <= TOLERANCE) {
        inBandTicks += 1;
        if (inBandTicks >= 2 && returnIndex < 0) returnIndex = index;
        if (returnIndex >= 0) outsideSinceRecovery = false;
      } else {
        inBandTicks = 0;
        if (returnIndex >= 0 && index > returnIndex && !outsideSinceRecovery) {
          reexitCount += 1;
          outsideSinceRecovery = true;
        }
      }
    });
    return { returnIndex, reexitCount };
  }, [observations]);
  const baselineComparison = useMemo(
    () => compareOneStepBaselines(observations.map((observation) => observation.error)),
    [observations]
  );

  const runPremiumScenario = async () => {
    setScenarioBusy(true);
    setScenarioError("");
    const nextSeed = scenarioSeed + (scenario ? 1 : 0);
    setScenarioSeed(nextSeed);
    try {
      await new Promise((resolve) => setTimeout(resolve, 20));
      setScenario(runScenario(orderMode, liquidityMode, nextSeed));
    } catch (error) {
      setScenarioError(error instanceof Error ? error.message : "The scenario could not be completed.");
    } finally {
      setScenarioBusy(false);
    }
  };

  const openAccess = () => {
    setEmail("");
    setOtp("");
    setOtpRequestId("");
    setOtpSent(false);
    setAuthError("");
    setPremiumVisible(true);
  };

  const sendOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setAuthError("Enter a valid email address to continue.");
      return;
    }
    setAuthBusy(true);
    setAuthError("");
    try {
      const requestId = await requestEmailCode(normalizedEmail);
      setEmail(normalizedEmail);
      setOtpRequestId(requestId);
      setOtpSent(true);
      setResendAfter(Date.now() + 30_000);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not send the verification code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const resendOtp = async () => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const requestId = await requestEmailCode(email);
      setOtpRequestId(requestId);
      setOtp("");
      setResendAfter(Date.now() + 30_000);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not resend the verification code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const confirmOtp = async () => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const session = await verifyEmailCode(otpRequestId, otp.trim());
      setVerifiedUntil(session.expiresAt);
      setVerifiedEmail(email);
      setPremiumVisible(false);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "That code could not be verified.");
    } finally {
      setAuthBusy(false);
    }
  };

  const feedState = market?.cexState === "live" && market?.dexState === "live"
    ? "live"
    : market?.cex || market?.dex ? "stale" : "unavailable";
  const statBasis = isWide ? "23%" : "47%";
  const resendSeconds = Math.max(0, Math.ceil((resendAfter - clock) / 1_000));

  return (
    <View style={styles.appRoot}>
      <StatusBar barStyle="dark-content" />
    <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.topbar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>A</Text></View>
            <View>
              <Text style={styles.brandName}>APP</Text>
              <Text style={styles.brandSub}>AMM TELEMETRY</Text>
            </View>
          </View>
          <View style={styles.topbarRight}>
            <FeedBadge label="Ethereum · ETH/USD" state={feedState} />
            <Pressable
              accessibilityRole="button"
              style={styles.refreshButton}
              onPress={() => { void refresh(); }}
              disabled={refreshing}
            >
              {refreshing ? <ActivityIndicator size="small" color={COLORS.forest} /> : <Text style={styles.refreshText}>Refresh</Text>}
            </Pressable>
          </View>
        </View>

        <View style={[styles.hero, isWide && styles.heroWide, isNarrow && styles.heroNarrow]}>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>LIVE MARKET MONITOR · MVP</Text>
            <Text style={[styles.heroTitle, isNarrow && styles.heroTitleNarrow]}>When does liquidity keep up?</Text>
            <Text style={styles.heroDescription}>
              Observe the live price gap between a centralized exchange and an Ethereum AMM pool. Explore the thesis stress metrics after email verification.
            </Text>
          </View>
          <View style={styles.poolTag}>
            <Text style={styles.poolTagLabel}>DEX POOL</Text>
            <Text style={styles.poolTagName}>Uniswap v2 · WETH / USDC</Text>
            <Text style={styles.poolTagAddress}>{POOL_ADDRESS.slice(0, 10)}…{POOL_ADDRESS.slice(-8)}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.overline}>CURRENT CONDITIONS</Text>
            <Text style={styles.sectionTitle}>Market snapshot</Text>
          </View>
          <Text style={styles.updatedLabel}>Checked {timestampLabel(market?.lastRefreshAt)}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard basis={statBasis} label="CEX spot · ETH/USDT" value={formatUsd(market?.cex?.price)} note="Binance public ticker" />
          <StatCard basis={statBasis} label="DEX implied · ETH/USD" value={formatUsd(market?.dex?.priceUsd)} note="Uniswap v2 pool price" />
          <StatCard
            basis={statBasis}
            label="Log-price tracking gap"
            value={errorBps === null ? "—" : `${errorBps > 0 ? "+" : ""}${errorBps.toFixed(2)} bps`}
            note={trackingError !== null
              ? "ln(DEX price / CEX price)"
              : market?.cex && market.dex && joinSkew > MAX_INGESTION_SKEW_MS
                ? "Feed ingestion times differ by more than 10s"
                : "Awaiting fresh data from both feeds"}
            accent
          />
          <StatCard basis={statBasis} label="Pool reserves · TVL" value={formatCompactUsd(market?.dex?.liquidityUsd)} note="DEX pool liquidity estimate" />
        </View>

        <View style={[styles.dashboardGrid, isWide && styles.dashboardGridWide]}>
          <HistoryChart observations={observations} />
          <View style={styles.sourceCard}>
            <Text style={styles.overline}>FEED HEALTH</Text>
            <Text style={styles.cardTitle}>Data you can inspect</Text>
            <View style={styles.sourceRow}>
              <View><Text style={styles.sourceName}>Binance spot</Text><Text style={styles.sourceTimestamp}>Ingested {timestampLabel(market?.cex?.receivedAt)}</Text></View>
              <FeedBadge label="CEX" state={market?.cexState ?? "unavailable"} />
            </View>
            <View style={styles.sourceRow}>
              <View><Text style={styles.sourceName}>GeckoTerminal · Uniswap v2</Text><Text style={styles.sourceTimestamp}>Ingested {timestampLabel(market?.dex?.receivedAt)}</Text></View>
              <FeedBadge label="DEX" state={market?.dexState ?? "unavailable"} />
            </View>
            <View style={styles.sourceStats}>
              <View style={styles.sourceStat}>
                <Text style={styles.sourceStatLabel}>DEX 24h volume</Text>
                <Text style={styles.sourceStatValue}>{formatCompactUsd(market?.dex?.volume24hUsd)}</Text>
              </View>
              <View style={styles.sourceStat}>
                <Text style={styles.sourceStatLabel}>24h volume / TVL</Text>
                <Text style={styles.sourceStatValue}>{turnover === null ? "—" : `${(turnover * 100).toFixed(2)}%`}</Text>
              </View>
            </View>
            <Text style={styles.sourceFootnote}>Stablecoin quotes are treated as approximately $1. Prices join only within 10 seconds of client ingestion time. Turnover is not a per-swap reserve impact measure.</Text>
            <Pressable
              accessibilityRole="link"
              onPress={() => { void Linking.openURL(`https://www.geckoterminal.com/eth/pools/${POOL_ADDRESS}`); }}
              style={styles.sourceAttribution}
            >
              <Text style={styles.sourceAttributionText}>On-chain data provided by GeckoTerminal ↗</Text>
            </Pressable>
          </View>
        </View>

        {!verifiedEmail ? (
          <View style={[styles.unlockCard, isWide && styles.unlockCardWide, isNarrow && styles.unlockCardNarrow]}>
            <View style={styles.unlockTextBlock}>
              <Text style={styles.unlockEyebrow}>FULL DASHBOARD</Text>
              <Text style={styles.unlockTitle}>Stress metrics &amp; scenario lab</Text>
              <Text style={styles.unlockDescription}>Verify your email to inspect modeled arbitrage capacity and run a bounded Monte Carlo stress scenario.</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={openAccess} style={styles.unlockButton}>
              <Text style={styles.unlockButtonText}>Verify email to enter</Text>
              <Text style={styles.unlockArrow}>→</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.premiumSection}>
            <View style={styles.premiumHeading}>
              <View>
                <Text style={styles.overline}>VERIFIED · {verifiedEmail}</Text>
                <Text style={styles.sectionTitle}>Stress telemetry</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => { setVerifiedEmail(""); setVerifiedUntil(0); setScenario(null); }} style={styles.signOutButton}>
                <Text style={styles.signOutText}>Sign out</Text>
              </Pressable>
            </View>

            <View style={styles.metricGrid}>
              <MetricCard
                label="Modeled arbitrage capacity"
                value={capacityRatio === null ? "—" : Number.isFinite(capacityRatio) ? `${capacityRatio.toFixed(2)}×` : "No trade"}
                detail="3% reserve cap ÷ estimated input needed · 30 bps fee · gas and latency omitted"
              />
              <MetricCard
                label="Ideal max correction / tick"
                value={`${(2 * Math.log(1 + scenarioConstants.capacityFraction) * 100).toFixed(2)}%`}
                detail="2 ln(1+c), fee-free constant-product bound"
              />
              <MetricCard
                label="Live session re-exits"
                value={historyState.returnIndex < 0 ? "Waiting" : `${historyState.reexitCount} / 1`}
                detail={historyState.returnIndex < 0
                  ? "Needs 2 consecutive samples inside the 30 bps band"
                  : `Since first sustained return · ${observations.length} session samples`}
              />
              <MetricCard
                label="Observed order proxy"
                value={turnover === null ? "—" : `${(turnover * 100).toFixed(2)}%`}
                detail="DEX 24h volume / current TVL · not an individual swap"
              />
              <MetricCard
                label="One-step holdout MAE"
                value={baselineComparison
                  ? `${baselineComparison.persistenceMaeBps.toFixed(1)} / ${baselineComparison.ar1MaeBps.toFixed(1)} bps`
                  : "Collecting"}
                detail={baselineComparison
                  ? `Persistence / AR(1) · n=${baselineComparison.holdoutCount} · AR(1) φ=${baselineComparison.ar1Coefficient.toFixed(2)}`
                  : "Needs 30 ordered session samples · persistence / AR(1)"}
              />
            </View>

          <View style={[styles.labCard, isWide && styles.labCardWide]}>
              <View style={styles.labCopy}>
                <Text style={styles.unlockEyebrow}>HIGH-COMPUTE DEMONSTRATION</Text>
                <Text style={styles.labTitle}>Post-recovery stress test</Text>
                <Text style={styles.labDescription}>
                  {scenarioConstants.paths.toLocaleString()} paths × {scenarioConstants.ticks} ticks per run. The simulation uses a fixed seed and reports recovery coverage and later exits.
                </Text>
                <View style={styles.assumptionNote}>
                  <Text style={styles.assumptionNoteText}>Synthetic scenario · 30 bps return band · 3% arbitrage capacity per tick · not a live-market forecast.</Text>
                </View>
              </View>
              <View style={styles.labControls}>
                <Text style={styles.controlLabel}>ORDER SIZING</Text>
                <View style={styles.choiceRow}>
                  <ToggleChoice label="Fixed size" selected={orderMode === "fixed-size"} onPress={() => setOrderMode("fixed-size")} />
                  <ToggleChoice label="Reserve scaled" selected={orderMode === "reserve-scaled"} onPress={() => setOrderMode("reserve-scaled")} />
                </View>
                <Text style={styles.controlLabel}>POOL DEPTH</Text>
                <View style={styles.choiceRow}>
                  <ToggleChoice label="Standard" selected={liquidityMode === "standard"} onPress={() => setLiquidityMode("standard")} />
                  <ToggleChoice label="Shallow · 0.5×" selected={liquidityMode === "shallow"} onPress={() => setLiquidityMode("shallow")} />
                </View>
                <Pressable accessibilityRole="button" onPress={runPremiumScenario} disabled={scenarioBusy} style={[styles.runButton, scenarioBusy && styles.runButtonDisabled]}>
                  {scenarioBusy ? <ActivityIndicator size="small" color={COLORS.paper} /> : <Text style={styles.runButtonText}>{scenario ? "Run again" : "Run stress scenario"}</Text>}
                </Pressable>
                {scenario && <Text style={styles.computeCost}>
                  {scenario.paths.toLocaleString()} × {scenario.ticksPerPath} = {(scenario.paths * scenario.ticksPerPath).toLocaleString()} model ticks · {scenario.elapsedMs.toFixed(0)} ms {scenario.computeLocation === "server" ? "server" : "on device"} · workload only, not a billing estimate · seed {scenario.seed}
                </Text>}
                {scenarioError ? <Text accessibilityRole="alert" style={styles.scenarioError}>{scenarioError}</Text> : null}
              </View>
              {scenario && <View style={styles.resultsPanel}>
                <View style={styles.resultHeading}>
                  <Text style={styles.cardTitle}>Scenario result</Text>
                  <Text style={styles.resultTag}>
                    SYNTHETIC · {scenario.orderMode === "fixed-size" ? "FIXED SIZE" : "RESERVE SCALED"} · {scenario.liquidityMode === "shallow" ? "SHALLOW" : "STANDARD"} · SEED {scenario.seed}
                  </Text>
                </View>
                <View style={styles.resultGrid}>
                  <MetricCard label="Recovery coverage" value={`${(scenario.recoveryRate * 100).toFixed(1)}%`} detail={`${scenario.recoveredPaths.toLocaleString()} of ${scenario.paths.toLocaleString()} paths returned`} />
                  <MetricCard label="Re-exit rate" value={scenario.reexitRate === null ? "—" : `${(scenario.reexitRate * 100).toFixed(1)}%`} detail={`${scenario.reexitedPaths.toLocaleString()} of ${scenario.recoveredPaths.toLocaleString()} recovered paths later exited`} />
                  <MetricCard label="Mean return tick" value={scenario.meanRecoveryTick === null ? "—" : scenario.meanRecoveryTick.toFixed(1)} detail="Two consecutive observations inside the band" />
                </View>
              </View>}
            </View>
          </View>
        )}

        <View style={styles.methodRow}>
          <View style={styles.methodCopy}>
            <Text style={styles.overline}>READ THE MEASURES</Text>
            <Text style={styles.methodTitle}>One screen, three evidence types.</Text>
          </View>
          <View style={styles.methodItem}>
            <Text style={styles.methodNumber}>01</Text>
            <Text style={styles.methodItemTitle}>Observed</Text>
            <Text style={styles.methodItemText}>Exchange prices, DEX pool liquidity and daily volume come from public feeds. Updates poll every 30 seconds.</Text>
          </View>
          <View style={styles.methodItem}>
            <Text style={styles.methodNumber}>02</Text>
            <Text style={styles.methodItemTitle}>Calculated</Text>
            <Text style={styles.methodItemText}>The log-price gap uses current prices. One-step errors use a chronological 80/20 holdout, with each step using only the preceding observed gap.</Text>
          </View>
          <View style={styles.methodItem}>
            <Text style={styles.methodNumber}>03</Text>
            <Text style={styles.methodItemTitle}>Simulated</Text>
            <Text style={styles.methodItemText}>Scenario results use synthetic flows and stated settings. They are not estimates of profitable trading or market risk.</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerCopy}>APP · THESIS EXTENSION · {new Date().getFullYear()}</Text>
          <Pressable accessibilityRole="link" onPress={() => { void Linking.openURL("https://github.com/edwardcalderon/Master-s-thesis"); }}>
            <Text style={styles.footerLink}>Research repository ↗</Text>
          </Pressable>
          <Text style={styles.footerLimit}>No trading execution · no operational risk thresholds</Text>
        </View>
      </ScrollView>

      <Modal visible={premiumVisible} transparent animationType="fade" onRequestClose={() => setPremiumVisible(false)}>
        <KeyboardAvoidingView style={styles.modalShade} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.authCard}>
            <View style={styles.modalTopline}>
              <View>
                <Text style={styles.unlockEyebrow}>PREMIUM DASHBOARD</Text>
                <Text style={styles.authTitle}>{otpSent ? "Check your inbox" : "Verify your email"}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setPremiumVisible(false)} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.authDescription}>
              {otpSent ? `Enter the eight-digit code sent to ${email}.` : "A one-time code is required to view the scenario dashboard."}
            </Text>

            {!otpSent ? <>
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.faint}
                style={styles.authInput}
                value={email}
              />
              <Pressable accessibilityRole="button" onPress={sendOtp} disabled={authBusy} style={styles.authButton}>
                {authBusy ? <ActivityIndicator color={COLORS.paper} /> : <Text style={styles.authButtonText}>Send verification code</Text>}
              </Pressable>
            </> : <>
              <Text style={styles.inputLabel}>EIGHT-DIGIT CODE</Text>
              <TextInput
                autoComplete="one-time-code"
                keyboardType="number-pad"
                maxLength={8}
                onChangeText={setOtp}
                placeholder="00000000"
                placeholderTextColor={COLORS.faint}
                style={[styles.authInput, styles.otpInput]}
                value={otp}
              />
              <Pressable accessibilityRole="button" onPress={confirmOtp} disabled={authBusy} style={styles.authButton}>
                {authBusy ? <ActivityIndicator color={COLORS.paper} /> : <Text style={styles.authButtonText}>Verify &amp; enter</Text>}
              </Pressable>
              <Pressable accessibilityRole="button" onPress={resendOtp} disabled={authBusy || resendSeconds > 0} style={styles.backButton}>
                <Text style={[styles.backButtonText, (authBusy || resendSeconds > 0) && styles.disabledLink]}>
                  {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend code"}
                </Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => { setOtpSent(false); setOtpRequestId(""); setOtp(""); setAuthError(""); }} style={styles.backButton}>
                <Text style={styles.backButtonText}>Use a different email</Text>
              </Pressable>
            </>}
            {authError ? <Text accessibilityRole="alert" style={styles.authError}>{authError}</Text> : null}
            {usesEmailOtp && <Text style={styles.authFinePrint}>PocketBase stores the email and verifies each one-time code. Scenario simulations run locally on this device.</Text>}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: { backgroundColor: COLORS.canvas, flex: 1, minHeight: "100%" },
  page: { alignSelf: "center", maxWidth: 1320, paddingHorizontal: 28, width: "100%" },
  topbar: { alignItems: "center", borderBottomColor: COLORS.line, borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", minHeight: 80 },
  brand: { alignItems: "center", flexDirection: "row", gap: 11 },
  brandMark: { alignItems: "center", backgroundColor: COLORS.forest, borderRadius: 9, height: 38, justifyContent: "center", width: 38 },
  brandMarkText: { color: COLORS.paper, fontSize: 21, fontWeight: "700" },
  brandName: { color: COLORS.ink, fontSize: 16, fontWeight: "800", letterSpacing: 2 },
  brandSub: { color: COLORS.muted, fontSize: 9, fontWeight: "600", letterSpacing: 1.3, marginTop: 3 },
  topbarRight: { alignItems: "center", flexDirection: "row", gap: 14 },
  feedBadge: { alignItems: "center", flexDirection: "row", gap: 6 },
  feedDot: { borderRadius: 4, height: 7, width: 7 },
  feedBadgeText: { color: COLORS.muted, fontSize: 10, fontWeight: "600", letterSpacing: 0.4, textTransform: "uppercase" },
  refreshButton: { alignItems: "center", borderColor: COLORS.line, borderRadius: 7, borderWidth: 1, justifyContent: "center", minHeight: 34, minWidth: 74, paddingHorizontal: 10 },
  refreshText: { color: COLORS.forest, fontSize: 11, fontWeight: "700" },
  hero: { alignItems: "flex-end", flexDirection: "row", justifyContent: "space-between", paddingBottom: 34, paddingTop: 49 },
  heroWide: { gap: 32 },
  heroNarrow: { alignItems: "flex-start", flexDirection: "column", gap: 21 },
  heroCopy: { flex: 1, maxWidth: 760 },
  eyebrow: { color: COLORS.forest, fontSize: 10, fontWeight: "700", letterSpacing: 1.4, marginBottom: 13 },
  heroTitle: { color: COLORS.ink, fontSize: 47, fontWeight: "600", letterSpacing: -1.8, lineHeight: 52, maxWidth: 720 },
  heroTitleNarrow: { fontSize: 36, lineHeight: 40 },
  heroDescription: { color: COLORS.muted, fontSize: 15, lineHeight: 23, marginTop: 15, maxWidth: 640 },
  poolTag: { backgroundColor: COLORS.dark, borderRadius: 11, marginBottom: 4, minWidth: 235, paddingHorizontal: 18, paddingVertical: 16 },
  poolTagLabel: { color: COLORS.lime, fontSize: 9, fontWeight: "700", letterSpacing: 1.2 },
  poolTagName: { color: COLORS.paper, fontSize: 13, fontWeight: "700", marginTop: 7 },
  poolTagAddress: { color: "#B9C9C0", fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 9, marginTop: 5 },
  sectionHeader: { alignItems: "flex-end", flexDirection: "row", justifyContent: "space-between", marginBottom: 13 },
  overline: { color: COLORS.faint, fontSize: 9, fontWeight: "700", letterSpacing: 1.2 },
  sectionTitle: { color: COLORS.ink, fontSize: 22, fontWeight: "600", letterSpacing: -0.4, marginTop: 5 },
  updatedLabel: { color: COLORS.faint, fontSize: 10, marginBottom: 4 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { backgroundColor: COLORS.paper, borderColor: COLORS.line, borderRadius: 9, borderWidth: 1, flexBasis: "24%", flexGrow: 1, minHeight: 105, paddingHorizontal: 16, paddingVertical: 14 },
  statLabel: { color: COLORS.faint, fontSize: 9, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  statValue: { color: COLORS.ink, fontSize: 23, fontWeight: "600", letterSpacing: -0.7, marginTop: 14 },
  statValueAccent: { color: COLORS.forest },
  statNote: { color: COLORS.muted, fontSize: 10, marginTop: 5 },
  dashboardGrid: { gap: 12, marginTop: 13 },
  dashboardGridWide: { flexDirection: "row" },
  chartCard: { backgroundColor: COLORS.paper, borderColor: COLORS.line, borderRadius: 10, borderWidth: 1, flex: 1.5, minHeight: 262, padding: 18 },
  cardHeadingRow: { alignItems: "flex-end", flexDirection: "row", justifyContent: "space-between" },
  cardTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "600", marginTop: 5 },
  chartUnit: { color: COLORS.faint, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 9 },
  chart: { height: 142, flexDirection: "row", marginTop: 20, overflow: "hidden", position: "relative" },
  chartGuide: { backgroundColor: "#E9EEEA", height: 1, left: 0, position: "absolute", right: 0 },
  chartBarSlot: { alignItems: "center", flex: 1, justifyContent: "flex-end", zIndex: 1 },
  chartBar: { borderTopLeftRadius: 2, borderTopRightRadius: 2, minWidth: 3, width: "58%" },
  chartEmpty: { alignItems: "center", justifyContent: "center", width: "100%" },
  chartEmptyText: { color: COLORS.faint, fontSize: 11, textAlign: "center" },
  chartFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 11 },
  chartAxis: { color: COLORS.faint, fontSize: 9 },
  sourceCard: { backgroundColor: COLORS.paper, borderColor: COLORS.line, borderRadius: 10, borderWidth: 1, flex: 1, padding: 18 },
  sourceRow: { alignItems: "center", borderBottomColor: COLORS.line, borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", minHeight: 45 },
  sourceName: { color: COLORS.ink, fontSize: 11, fontWeight: "600" },
  sourceTimestamp: { color: COLORS.faint, fontSize: 8, marginTop: 3 },
  sourceStats: { flexDirection: "row", gap: 18, paddingTop: 15 },
  sourceStat: { flex: 1 },
  sourceStatLabel: { color: COLORS.faint, fontSize: 9, textTransform: "uppercase" },
  sourceStatValue: { color: COLORS.ink, fontSize: 14, fontWeight: "600", marginTop: 5 },
  sourceFootnote: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 13 },
  sourceAttribution: { alignSelf: "flex-start", marginTop: 8, paddingVertical: 2 },
  sourceAttributionText: { color: COLORS.forest, fontSize: 10, fontWeight: "600" },
  unlockCard: { alignItems: "center", backgroundColor: COLORS.dark, borderRadius: 12, flexDirection: "row", justifyContent: "space-between", marginTop: 13, minHeight: 136, paddingHorizontal: 25, paddingVertical: 23 },
  unlockCardWide: { gap: 28 },
  unlockCardNarrow: { alignItems: "flex-start", flexDirection: "column", gap: 17 },
  unlockTextBlock: { flex: 1 },
  unlockEyebrow: { color: COLORS.lime, fontSize: 9, fontWeight: "700", letterSpacing: 1.2 },
  unlockTitle: { color: COLORS.paper, fontSize: 22, fontWeight: "600", letterSpacing: -0.4, marginTop: 7 },
  unlockDescription: { color: "#C4D2CA", fontSize: 11, lineHeight: 17, marginTop: 6, maxWidth: 600 },
  unlockButton: { alignItems: "center", backgroundColor: COLORS.lime, borderRadius: 7, flexDirection: "row", gap: 14, justifyContent: "center", minHeight: 45, paddingHorizontal: 16 },
  unlockButtonText: { color: COLORS.dark, fontSize: 11, fontWeight: "700" },
  unlockArrow: { color: COLORS.dark, fontSize: 18 },
  premiumSection: { marginTop: 34 },
  premiumHeading: { alignItems: "flex-end", flexDirection: "row", justifyContent: "space-between", marginBottom: 13 },
  signOutButton: { borderColor: COLORS.line, borderRadius: 6, borderWidth: 1, marginBottom: 3, paddingHorizontal: 10, paddingVertical: 7 },
  signOutText: { color: COLORS.muted, fontSize: 10, fontWeight: "600" },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricCard: { backgroundColor: COLORS.paper, borderColor: COLORS.line, borderRadius: 9, borderWidth: 1, flex: 1, flexBasis: "22%", minWidth: 175, paddingHorizontal: 15, paddingVertical: 14 },
  metricValue: { color: COLORS.forest, fontSize: 24, fontWeight: "600", letterSpacing: -0.5, marginTop: 11 },
  metricDetail: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 6 },
  labCard: { backgroundColor: COLORS.dark, borderRadius: 12, flexDirection: "row", flexWrap: "wrap", gap: 26, marginTop: 13, padding: 22 },
  labCardWide: { flexWrap: "nowrap" },
  labCopy: { flex: 1, minWidth: 230 },
  labTitle: { color: COLORS.paper, fontSize: 22, fontWeight: "600", letterSpacing: -0.5, marginTop: 7 },
  labDescription: { color: "#C4D2CA", fontSize: 11, lineHeight: 17, marginTop: 8, maxWidth: 480 },
  assumptionNote: { borderLeftColor: COLORS.lime, borderLeftWidth: 2, marginTop: 19, paddingLeft: 11 },
  assumptionNoteText: { color: "#C4D2CA", fontSize: 10, lineHeight: 15 },
  labControls: { flex: 1, minWidth: 250 },
  controlLabel: { color: "#AFC2B7", fontSize: 9, fontWeight: "700", letterSpacing: 1.1, marginBottom: 7, marginTop: 7 },
  choiceRow: { flexDirection: "row", gap: 7 },
  choice: { borderColor: "#496459", borderRadius: 6, borderWidth: 1, flex: 1, justifyContent: "center", minHeight: 34, paddingHorizontal: 9 },
  choiceSelected: { backgroundColor: COLORS.lime, borderColor: COLORS.lime },
  choiceText: { color: "#D2DED6", fontSize: 10, fontWeight: "600", textAlign: "center" },
  choiceTextSelected: { color: COLORS.dark },
  runButton: { alignItems: "center", backgroundColor: COLORS.forest, borderRadius: 7, justifyContent: "center", marginTop: 14, minHeight: 42 },
  runButtonDisabled: { opacity: 0.65 },
  runButtonText: { color: COLORS.paper, fontSize: 11, fontWeight: "700" },
  computeCost: { color: "#AFC2B7", fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 9, lineHeight: 14, marginTop: 9 },
  scenarioError: { color: "#F0A49B", fontSize: 10, lineHeight: 15, marginTop: 9 },
  resultsPanel: { backgroundColor: COLORS.darkPanel, borderRadius: 9, flexBasis: "100%", padding: 16 },
  resultHeading: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 11 },
  resultTag: { color: COLORS.lime, fontSize: 8, fontWeight: "700", letterSpacing: 0.8 },
  resultGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  methodRow: { borderTopColor: COLORS.line, borderTopWidth: 1, flexDirection: "row", flexWrap: "wrap", gap: 24, marginTop: 37, paddingBottom: 36, paddingTop: 25 },
  methodCopy: { flex: 1, minWidth: 210 },
  methodTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "600", lineHeight: 22, marginTop: 7, maxWidth: 220 },
  methodItem: { flex: 1, minWidth: 190 },
  methodNumber: { color: COLORS.forest, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 10 },
  methodItemTitle: { color: COLORS.ink, fontSize: 12, fontWeight: "700", marginTop: 7 },
  methodItemText: { color: COLORS.muted, fontSize: 10, lineHeight: 16, marginTop: 5 },
  footer: { alignItems: "center", borderTopColor: COLORS.line, borderTopWidth: 1, flexDirection: "row", flexWrap: "wrap", gap: 13, justifyContent: "space-between", minHeight: 65 },
  footerCopy: { color: COLORS.faint, fontSize: 9, fontWeight: "700", letterSpacing: 0.7 },
  footerLink: { color: COLORS.forest, fontSize: 10, fontWeight: "600" },
  footerLimit: { color: COLORS.faint, fontSize: 9 },
  modalShade: { alignItems: "center", backgroundColor: "rgba(13,28,22,0.52)", flex: 1, justifyContent: "center", padding: 20 },
  authCard: { backgroundColor: COLORS.paper, borderRadius: 12, maxWidth: 460, padding: 25, width: "100%" },
  modalTopline: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" },
  authTitle: { color: COLORS.ink, fontSize: 25, fontWeight: "600", letterSpacing: -0.7, marginTop: 7 },
  closeButton: { alignItems: "center", borderColor: COLORS.line, borderRadius: 16, borderWidth: 1, height: 31, justifyContent: "center", width: 31 },
  closeButtonText: { color: COLORS.muted, fontSize: 21, lineHeight: 24 },
  authDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginBottom: 19, marginTop: 10 },
  inputLabel: { color: COLORS.faint, fontSize: 9, fontWeight: "700", letterSpacing: 1, marginBottom: 7 },
  authInput: { borderColor: COLORS.line, borderRadius: 7, borderWidth: 1, color: COLORS.ink, fontSize: 14, minHeight: 45, paddingHorizontal: 13 },
  otpInput: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 19, letterSpacing: 8 },
  authButton: { alignItems: "center", backgroundColor: COLORS.forest, borderRadius: 7, justifyContent: "center", marginTop: 13, minHeight: 45 },
  authButtonText: { color: COLORS.paper, fontSize: 12, fontWeight: "700" },
  backButton: { alignItems: "center", marginTop: 12, paddingVertical: 7 },
  backButtonText: { color: COLORS.forest, fontSize: 10, fontWeight: "600" },
  disabledLink: { color: COLORS.faint },
  authError: { color: COLORS.red, fontSize: 10, lineHeight: 15, marginTop: 11 },
  authFinePrint: { color: COLORS.faint, fontSize: 9, lineHeight: 14, marginTop: 12 }
});

export default App;
