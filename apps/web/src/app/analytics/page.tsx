"use client";

import { useEffect, useState } from "react";
import { Box, Stack, Typography, Button } from "@common-origin/design-system";
import { 
  getEventCountByType, 
  getPlanMetrics, 
  getCostOptimizationMetrics,
  getIngredientReuseMetrics,
  getSwapMetrics,
  clearEvents,
  isOptedOut,
  setOptOut,
  track
} from "@/lib/analytics";
import { useHydrated } from "@/lib/client/useHydrated";

/** The setting and the events are in localStorage, so they're read only once hydrated (see useHydrated). */
export default function AnalyticsPage() {
  if (useHydrated()) return <AnalyticsDashboard />;

  return (
    <Box as="main" p="2xl">
      <Stack direction="column" gap="xl">
        <Typography variant="h1">Analytics Dashboard</Typography>
        <Typography color="subdued">Loading…</Typography>
      </Stack>
    </Box>
  );
}

function AnalyticsDashboard() {
  const [optOut, setOptOutState] = useState(isOptedOut);

  useEffect(() => {
    track('page_view', { page: '/analytics' });
  }, []);

  const handleToggleOptOut = () => {
    const newValue = !optOut;
    setOptOut(newValue);
    setOptOutState(newValue);
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all analytics data? This cannot be undone.')) {
      clearEvents();
      window.location.reload();
    }
  };

  if (optOut) {
    return (
      <Box as="main" p="2xl">
        <Stack direction="column" gap="xl">
          <Typography variant="h1">Analytics Dashboard</Typography>
          
          <Box p="2xl" bg="color.fill.muted" borderRadius="lg" border="default">
            <Stack direction="column" gap="md">
              <Typography variant="h3">Analytics Disabled</Typography>
              <Typography variant="body">
                You have opted out of analytics. No usage data is being collected or sent.
              </Typography>
              <Button variant="secondary" size="medium" onClick={handleToggleOptOut}>
                Enable Analytics
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Box>
    );
  }

  const eventCounts = getEventCountByType();
  const planMetrics = getPlanMetrics(30);
  const costMetrics = getCostOptimizationMetrics(30);
  const reuseMetrics = getIngredientReuseMetrics(30);
  const swapMetrics = getSwapMetrics(30);

  return (
    <Box as="main" p="2xl">
      <Stack direction="column" gap="xl">
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h1">Analytics Dashboard</Typography>
          <Stack direction="row" gap="md">
            <Button variant="secondary" size="small" onClick={handleClearData}>
              Clear Data
            </Button>
            <Button variant="secondary" size="small" onClick={handleToggleOptOut}>
              Disable Analytics
            </Button>
          </Stack>
        </Stack>

        <Typography variant="body">
          Privacy-first analytics. The detail on this page stays on your device. Anonymous usage counts (which features are used, with no recipe content, names or emails) are also sent to Meal Agent, and opting out stops both.
        </Typography>

        {/* Plan Metrics */}
        <Box p="lg" bg="surface.raised" borderRadius="lg" border="default">
          <Stack direction="column" gap="md">
            <Typography variant="h3">📋 Meal Planning (Last 30 Days)</Typography>
            
            <Stack direction="row" gap="2xl" wrap>
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Total Plans</Typography>
                <Typography variant="h2">{planMetrics.totalPlans}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Regenerations</Typography>
                <Typography variant="h2">{planMetrics.totalRegenerations}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Avg Cost</Typography>
                <Typography variant="h2">${planMetrics.avgCost.toFixed(2)}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Avg Days</Typography>
                <Typography variant="h2">{planMetrics.avgDayCount.toFixed(1)}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Conflict Rate</Typography>
                <Typography variant="h2">{planMetrics.conflictRate.toFixed(2)}</Typography>
              </div>
            </Stack>
          </Stack>
        </Box>

        {/* Cost Optimization */}
        <Box p="lg" bg="color.fill.success-muted" borderRadius="lg" border="success">
          <Stack direction="column" gap="md">
            <Typography variant="h3">💰 Cost Optimization</Typography>
            
            <Stack direction="row" gap="2xl" wrap>
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Total Savings</Typography>
                <Typography variant="h2" color="success">${costMetrics.totalSavings.toFixed(2)}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Avg Savings</Typography>
                <Typography variant="h2" color="success">{costMetrics.avgSavingsPercent.toFixed(1)}%</Typography>
              </div>
              
              <div style={{ flex: "1 1 200px" }}>
                <Typography variant="small">Top Method</Typography>
                <Typography variant="h2" color="success">{costMetrics.topMethod.replace(/_/g, ' ')}</Typography>
              </div>
            </Stack>
          </Stack>
        </Box>

        {/* Ingredient Reuse */}
        <Box p="lg" bg="surface.raised" borderRadius="lg" border="default">
          <Stack direction="column" gap="md">
            <Typography variant="h3">♻️ Ingredient Reuse</Typography>
            
            <Stack direction="row" gap="2xl" wrap>
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Total Reuses</Typography>
                <Typography variant="h2">{reuseMetrics.totalReuses}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Avg Recipes</Typography>
                <Typography variant="h2">{reuseMetrics.avgRecipeCount.toFixed(1)}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Packs Saved</Typography>
                <Typography variant="h2">{reuseMetrics.totalPacksSaved}</Typography>
              </div>
            </Stack>
            
            {reuseMetrics.topIngredients.length > 0 && (
              <div>
                <Typography variant="h4">Top Reused Ingredients</Typography>
                <Stack direction="column" gap="xs">
                  {reuseMetrics.topIngredients.map((item, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body">{item.ingredient}</Typography>
                      <Typography variant="small">{item.count} times</Typography>
                    </div>
                  ))}
                </Stack>
              </div>
            )}
          </Stack>
        </Box>

        {/* Swap Behavior */}
        <Box p="lg" bg="surface.raised" borderRadius="lg" border="default">
          <Stack direction="column" gap="md">
            <Typography variant="h3">🔄 Meal Swaps</Typography>
            
            <Stack direction="row" gap="2xl" wrap>
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Total Swaps</Typography>
                <Typography variant="h2">{swapMetrics.totalSwaps}</Typography>
              </div>
              
              <div style={{ flex: "1 1 150px" }}>
                <Typography variant="small">Per Plan</Typography>
                <Typography variant="h2">{swapMetrics.avgSwapsPerPlan.toFixed(1)}</Typography>
              </div>
            </Stack>
            
            {swapMetrics.topDays.length > 0 && (
              <div>
                <Typography variant="h4">Most Swapped Days</Typography>
                <Stack direction="column" gap="xs">
                  {swapMetrics.topDays.map((item, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body">{item.day}</Typography>
                      <Typography variant="small">{item.count} swaps</Typography>
                    </div>
                  ))}
                </Stack>
              </div>
            )}
          </Stack>
        </Box>

        {/* Event Breakdown */}
        <Box p="lg" bg="color.fill.muted" borderRadius="lg" border="default">
          <Stack direction="column" gap="md">
            <Typography variant="h3">📊 Event Breakdown</Typography>
            
            <Stack direction="column" gap="xs">
              {Object.entries(eventCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([type, count]) => (
                  <div key={type} style={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body">{type.replace(/_/g, ' ')}</Typography>
                    <Typography variant="small">{count}</Typography>
                  </div>
                ))}
            </Stack>
          </Stack>
        </Box>

        <Typography variant="small">
          💡 This detail is stored locally in your browser. 
          Clear your browser data or use the &quot;Clear Data&quot; button to delete it.
        </Typography>
      </Stack>
    </Box>
  );
}
