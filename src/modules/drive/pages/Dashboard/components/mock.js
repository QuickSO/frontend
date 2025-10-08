// export const CompensationDistData = {
//   title: "Compensation Distribution by Department",
//   data: [
//     {
//       category: "Category 1",
//       value: 3,
//       type: "Manager",
//     },
//     {
//       category: "Category 1",
//       value: 4,
//       type: "Marketing",
//     },
//     {
//       category: "Category 2",
//       value: 4.9,
//       type: "Manager",
//     },
//     {
//       category: "Category 2",
//       value: 6,
//       type: "Marketing",
//     },
//     {
//       category: "Category 3",
//       value: 2,
//       type: "Manager",
//     },
//     {
//       category: "Category 3",
//       value: 8,
//       type: "Marketing",
//     },
//     {
//       category: "Category 4",
//       value: 3,
//       type: "Manager",
//     },
//     {
//       category: "Category 4",
//       value: 7,
//       type: "Marketing",
//     },
//     {
//       category: "Category 5",
//       value: 6,
//       type: "Manager",
//     },
//     {
//       category: "Category 5",
//       value: 3,
//       type: "Marketing",
//     },
//   ],
//   xField: "value",
//   yField: "category",
//   seriesField: "type",
// };

export const CompensationDistByLocationData = {
  title: "Compensation Distribution by Location",
  data: [
    {
      label: "Mon.",
      type: "series1",
      value: 2800,
    },
    {
      label: "Mon.",
      type: "series2",
      value: 2260,
    },
    {
      label: "Tues.",
      type: "series1",
      value: 1800,
    },
    {
      label: "Tues.",
      type: "series2",
      value: 1300,
    },
    {
      label: "Wed.",
      type: "series1",
      value: 950,
    },
    {
      label: "Wed.",
      type: "series2",
      value: 900,
    },
    {
      label: "Thur.",
      type: "series1",
      value: 500,
    },
    {
      label: "Thur.",
      type: "series2",
      value: 390,
    },
    {
      label: "Fri.",
      type: "series1",
      value: 170,
    },
    {
      label: "Fri.",
      type: "series2",
      value: 100,
    },
  ],
  xField: "value",
  yField: "label",
  seriesField: "type",
};

export const EmployeesPerformanceData = {
  title: "Employees Performance",
  data: [
    {
      type: "Best Performing",
      value: 70,
    },
    {
      type: "Not Performing",
      value: 30,
    },
  ],
  angleField: "value",
  colorField: "type",
};
