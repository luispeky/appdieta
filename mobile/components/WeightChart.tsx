import React, { useState } from "react";
import { LayoutChangeEvent, Text, View } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";
import { colors } from "../lib/theme";
import { formatDateShort } from "../lib/date";

type Point = { date: string; weight: number };

export default function WeightChart({
  data,
  goal,
  height = 220,
}: {
  data: Point[];
  goal?: number | null;
  height?: number;
}) {
  const [w, setW] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);

  if (data.length === 0) {
    return (
      <View style={{ height: 140, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: colors.textFaint, fontSize: 13 }}>Sem registros de peso ainda.</Text>
      </View>
    );
  }

  const W = w || 320;
  const H = height;
  const padX = 34;
  const padY = 22;

  const weights = data.map((d) => d.weight);
  const values = goal != null ? [...weights, goal] : weights;
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const range = max - min;
  min -= range * 0.12;
  max += range * 0.12;

  const x = (i: number) => (data.length === 1 ? W / 2 : padX + (i / (data.length - 1)) * (W - padX * 2));
  const y = (v: number) => padY + (1 - (v - min) / (max - min)) * (H - padY * 2);

  const linePath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d.weight).toFixed(1)}`).join(" ");
  const areaPath =
    `M ${x(0).toFixed(1)} ${(H - padY).toFixed(1)} ` +
    data.map((d, i) => `L ${x(i).toFixed(1)} ${y(d.weight).toFixed(1)}`).join(" ") +
    ` L ${x(data.length - 1).toFixed(1)} ${(H - padY).toFixed(1)} Z`;

  const goalY = goal != null ? y(goal) : null;
  const labelStep = Math.ceil(data.length / 6);

  return (
    <View onLayout={onLayout} style={{ width: "100%" }}>
      {w > 0 && (
        <Svg width={W} height={H}>
          <Defs>
            <LinearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.brand} stopOpacity={0.22} />
              <Stop offset="1" stopColor={colors.brand} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {[0, 0.5, 1].map((t) => (
            <Line
              key={t}
              x1={padX}
              x2={W - padX}
              y1={padY + t * (H - padY * 2)}
              y2={padY + t * (H - padY * 2)}
              stroke={colors.border}
              strokeWidth={1}
            />
          ))}

          {goalY != null && (
            <>
              <Line x1={padX} x2={W - padX} y1={goalY} y2={goalY} stroke={colors.carb} strokeWidth={1.5} strokeDasharray="5 4" />
              <SvgText x={W - padX} y={goalY - 6} fontSize={11} fill={colors.carb} textAnchor="end" fontWeight="600">
                meta {goal} kg
              </SvgText>
            </>
          )}

          <Path d={areaPath} fill="url(#wgrad)" />
          <Path d={linePath} fill="none" stroke={colors.brand} strokeWidth={2.5} strokeLinejoin="round" />

          {data.map((d, i) => (
            <React.Fragment key={d.date}>
              <Circle cx={x(i)} cy={y(d.weight)} r={3.5} fill={colors.white} stroke={colors.brand} strokeWidth={2} />
              {i % labelStep === 0 && (
                <SvgText x={x(i)} y={H - 4} fontSize={10} fill={colors.textFaint} textAnchor="middle">
                  {formatDateShort(d.date)}
                </SvgText>
              )}
            </React.Fragment>
          ))}
        </Svg>
      )}
    </View>
  );
}
