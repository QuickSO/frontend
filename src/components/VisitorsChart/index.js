import React, { useState, useEffect } from "react";
import { Column } from "@ant-design/plots";

const VisitorsChart = () => {
  const data = [
    {
      type: "1/3",
      value: "6k",
    },
    {
      type: "4/10",
      value: "5k",
    },
    {
      type: "11/30",
      value: "4k",
    },
    {
      type: "31/60",
      value: "3k",
    },
    {
      type: "1/3",
      value: "2k",
    },
    {
      type: "3/10",
      value: "1k",
    },
    {
      type: "10/30",
      value: "0k",
    },
   
  ];
  const paletteSemanticRed = "#F4664A";
  const brandColor = "#5B8FF9";
  const config = {
    data,
    xField: "type",
    yField: "value",
    seriesField: "",
    // color: ({ type }) => {
    //   if (type === '10-30分' || type === '30+分') {
    //     return paletteSemanticRed;
    //   }

    //   return brandColor;
    // },
    // label: {
    //   content: (originData) => {
    //     const val = parseFloat(originData.value);

    //     if (val < 0.05) {
    //       return (val * 100).toFixed(1) + '%';
    //     }
    //   },
    //   offset: 10,
    // },
    legend: false,
    xAxis: {
      label: {
        autoHide: true,
        autoRotate: false,
      },
    },
  };
  return (
    <>
      <div
        style={{
          padding: "1rem",
          borderBottom: " 1px solid #cf6c58",
        }}
      >
        <p
          style={{
            color: " #cf6c58 ",
            fontSize: " 1.2rem",
            margin: "0rem",
            fontWeight: "500",
          }}
        >
          Visitors Statistics
        </p>
      </div>

      <Column style={{overflow:"auto", padding: 3}} {...config} />
    </>
  );
};

export default VisitorsChart;
