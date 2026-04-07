import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, Line, Rect } from 'react-native-svg';
import { Colors } from '@/constants/theme';

interface DataPoint {
  timestamp: number;
  value: number;
}

interface TrendChartProps {
  data: DataPoint[];
  width: number;
  height?: number;
  color?: string;
  showDots?: boolean;
  valueFormatter?: (value: number) => string;
  showRangeLabels?: boolean;
  detailed?: boolean;
  compact?: boolean;
}

const AXIS_WIDTH = 68;
const PADDING_LEFT = AXIS_WIDTH;
const PADDING_RIGHT = 16;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 24;

export function TrendChart({
  data,
  width,
  height = 120,
  color = Colors.primary,
  showDots = true,
  valueFormatter,
  showRangeLabels = false,
  detailed = false,
  compact = false,
}: TrendChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (data.length < 2) {
    return (
      <View style={[styles.empty, { width, height }]}>
        <Text style={styles.emptyText}>Not enough data for a chart</Text>
      </View>
    );
  }

  const sorted = [...data].sort((a, b) => a.timestamp - b.timestamp);
  const values = sorted.map(d => d.value);
  const minData = Math.min(...values);
  const maxData = Math.max(...values);
  const spread = Math.max(maxData - minData, maxData * 0.15 || 1);
  const minVal = Math.max(0, minData - spread * 0.2);
  const maxVal = maxData + spread * 0.2 || 1;
  const axisWidth = showRangeLabels ? AXIS_WIDTH : compact ? 10 : 18;
  const paddingLeft = axisWidth;
  const paddingRight = compact ? 10 : PADDING_RIGHT;
  const paddingTop = compact ? 8 : PADDING_TOP;
  const paddingBottom = compact ? 10 : 12;
  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;
  const scaleMarkers = [1, 0.75, 0.5, 0.25, 0].map((step) => ({
    value: minVal + (maxVal - minVal) * step,
    y: paddingTop + chartH * (1 - step),
  }));

  const points = sorted.map((d, i) => {
    const x = paddingLeft + (i / (sorted.length - 1)) * chartW;
    const y = paddingTop + chartH - ((d.value - minVal) / (maxVal - minVal)) * chartH;
    return { x, y };
  });
  const baselineY = paddingTop + chartH;
  const barWidth = Math.max(10, Math.min(compact ? 18 : 24, chartW / (sorted.length * (compact ? 1.8 : 2.1))));

  const avgValue = values.reduce((sum, value) => sum + value, 0) / values.length;
  const avgY = paddingTop + chartH - ((avgValue - minVal) / (maxVal - minVal)) * chartH;
  const latestIndex = points.length - 1;
  const activeIndex = selectedIndex ?? latestIndex;
  const activePoint = points[activeIndex];
  const activeSample = sorted[activeIndex];
  const formatTooltipDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const formatPointLabel = (timestamp: number, index: number) => {
    const date = new Date(timestamp);
    const previous = index > 0 ? new Date(sorted[index - 1].timestamp) : null;

    if (!previous || previous.getMonth() !== date.getMonth()) {
      return `${date.toLocaleDateString([], { month: 'short' })} ${date.getDate()}`;
    }

    return String(date.getDate());
  };
  const selectPointFromX = (touchX: number) => {
    const nearestIndex = points.reduce((closest, point, index) => {
      const currentDistance = Math.abs(point.x - touchX);
      const closestDistance = Math.abs(points[closest].x - touchX);
      return currentDistance < closestDistance ? index : closest;
    }, 0);

    setSelectedIndex(nearestIndex);
  };

  return (
    <View
      style={{ width, height }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(event) => selectPointFromX(event.nativeEvent.locationX)}
      onResponderMove={(event) => selectPointFromX(event.nativeEvent.locationX)}
      onResponderRelease={() => setSelectedIndex(null)}
      onResponderTerminate={() => setSelectedIndex(null)}
    >
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.25} />
            <Stop offset="1" stopColor={color} stopOpacity={0.02} />
          </LinearGradient>
        </Defs>
        {scaleMarkers.map((guide, index) => (
          <Line
            key={index}
            x1={paddingLeft}
            y1={guide.y}
            x2={width - paddingRight}
            y2={guide.y}
            stroke={Colors.cardBorder}
            strokeWidth={compact ? 0.8 : 1}
            opacity={showRangeLabels ? 1 : compact ? 0.45 : 0.28}
            strokeDasharray={compact ? '3 5' : '4 4'}
          />
        ))}
        {detailed ? (
          <>
            {[0, Math.floor(latestIndex / 2), latestIndex].map((index) => {
              const point = points[index];
              if (!point) return null;
              return (
              <Line
                key={`vertical-${index}`}
                x1={point.x}
                y1={paddingTop}
                x2={point.x}
                y2={paddingTop + chartH}
                stroke={Colors.cardBorder}
                strokeWidth={0.75}
                opacity={0.22}
                strokeDasharray="3 6"
              />
            );
            })}
            <Line
              x1={paddingLeft}
              y1={avgY}
              x2={width - paddingRight}
              y2={avgY}
              stroke={color}
              strokeWidth={1}
              opacity={0.45}
              strokeDasharray="6 5"
            />
          </>
        ) : null}
        {selectedIndex !== null && activePoint ? (
          <Line
            x1={activePoint.x}
            y1={paddingTop}
            x2={activePoint.x}
            y2={baselineY}
            stroke={color}
            strokeWidth={1.2}
            opacity={0.6}
            strokeDasharray="5 5"
          />
        ) : null}
        {points.map((point, index) => {
          const barHeight = Math.max(4, baselineY - point.y);
          const isActive = index === selectedIndex;
          const isLatest = detailed && index === latestIndex;

          return (
            <Rect
              key={`bar-${index}`}
              x={point.x - barWidth / 2}
              y={baselineY - barHeight}
              width={barWidth}
              height={barHeight}
              rx={Math.min(6, barWidth / 2)}
              fill={color}
              opacity={isActive ? 0.95 : isLatest ? 0.8 : 0.58}
            />
          );
        })}
        {showDots && points.map((point, index) => (
          <React.Fragment key={index}>
            {(detailed && index === latestIndex) || index === selectedIndex ? (
              <Circle cx={point.x} cy={point.y} r={8} fill={color} opacity={0.18} />
            ) : null}
            <Circle
              cx={point.x}
              cy={point.y}
              r={detailed && index === latestIndex ? 4.5 : index === selectedIndex ? 4.5 : 3.5}
              fill={Colors.surface}
              stroke={color}
              strokeWidth={2}
            />
          </React.Fragment>
        ))}
      </Svg>
      {selectedIndex !== null && activePoint && activeSample ? (
        <View
          style={[
            styles.tooltip,
            {
              left: Math.min(Math.max(activePoint.x - 48, paddingLeft), width - 104),
              top: Math.max(6, activePoint.y - 54),
            },
          ]}
        >
          <Text style={styles.tooltipValue}>
            {valueFormatter ? valueFormatter(activeSample.value) : String(activeSample.value)}
          </Text>
          <Text style={styles.tooltipDate}>{formatTooltipDate(activeSample.timestamp)}</Text>
        </View>
      ) : null}
      {showRangeLabels ? (
        <>
          {scaleMarkers.map((marker, index) => (
            <Text
              key={index}
              style={[
                styles.valueLabel,
                {
                  top: marker.y - 9,
                  width: axisWidth - 12,
                },
              ]}
            >
              {valueFormatter ? valueFormatter(marker.value) : String(marker.value)}
            </Text>
          ))}
        </>
      ) : null}
      <View
        style={[
          styles.labels,
          {
            paddingLeft,
            paddingRight,
            top: paddingTop + chartH - 3,
          },
        ]}
      >
        {sorted.map((point, index) => (
          <View
            key={`${point.timestamp}-${index}`}
            style={[
              styles.pointLabelWrap,
              {
                left: points[index].x - 16,
              },
            ]}
          >
            <View style={styles.pointTick} />
            <Text style={styles.dateLabel}>{formatPointLabel(point.timestamp, index)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
  },
  labels: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  pointLabelWrap: {
    position: 'absolute',
    width: 32,
    alignItems: 'center',
  },
  pointTick: {
    width: 1,
    height: 3,
    backgroundColor: Colors.cardBorder,
    marginBottom: 0,
  },
  dateLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 10,
  },
  valueLabel: {
    position: 'absolute',
    left: 0,
    width: AXIS_WIDTH - 12,
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'right',
    paddingRight: 10,
  },
  tooltip: {
    position: 'absolute',
    minWidth: 96,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  tooltipValue: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  tooltipDate: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
});
