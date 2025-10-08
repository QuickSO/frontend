import React from "react";
import { Bar } from "@ant-design/plots";

const Chart = (props) => {
  let { data, xField, yField, seriesField } = props;

  const config = {
    data: data.reverse(),
    isStack: true,
    label: {
      position: "middle",
      layout: [
        {
          type: "interval-adjust-position",
        },
        {
          type: "interval-hide-overlap",
        },
        {
          type: "adjust-color",
        },
      ],
    },
    xField,
    yField,
    seriesField,
  };

  return <Bar {...config} />;
};

export default Chart;
