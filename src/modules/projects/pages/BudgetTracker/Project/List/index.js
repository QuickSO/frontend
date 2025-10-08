import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Space, Button, Popconfirm, Tooltip, notification, Input, Table } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import qs from "qs";
import _ from "lodash";
import { MAX_PAGINATION_LIMIT } from "../../../../../../constants";
import { axios } from "../../../../../../App";
import { DataTable } from "../../../../components";
import { ReloadOutlined, PlusOutlined } from "@ant-design/icons";
import config from "./config";
import { Column } from "@ant-design/plots";
import * as XLSX from "xlsx";


const BudgetTrackerProjectList = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const budgetTableRef = useRef();

  // Extract the 'project' parameter from the search query
  const project = searchParams.get('project');
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
  });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({});
  const [searched, setSearched] = useState(false);
  const [chartData, setchartData] = useState([])

  const fetchData = async (params = null) => {
    try {
      setLoading(true);

      const queryObject = {
        populate: "*",
        filters: {
          budget_tracker: id,
        },
        pagination: {
          limit: MAX_PAGINATION_LIMIT,
        },
      };

      if (!_.isEmpty(params)) {
        queryObject["filters"] = params;
      }

      const response = await axios.get(
        `budget-tracker-phases?${qs.stringify(queryObject)}`
      );

      console.log('response', response);

      if (response?.data) {
        setData(
          response?.data?.data?.map((item, index) => ({
            id: item?.id,
            index: index,
            ...item?.attributes,
          }))
        );

        setchartData(
          response?.data?.data?.flatMap((item, i) => {
            // Extract milestone names, join them if there are multiple
            const milestoneNames = item?.attributes?.milestone?.data
              ?.map(m => m?.attributes?.name)
              .join(', ') || `ID ${item?.id}`;

            const phase = `R${i}`;

            return [
              {
                name: phase, // Use milestone names as the x-axis label
                type: 'Estimated Budget',
                value: item?.attributes?.total_estimated_budget,
              },
              {
                name: phase,
                type: 'Actual Budget',
                value: item?.attributes?.total_actual_budget,
              },
            ];
          })
        );


        setTotal(response?.data?.meta?.pagination?.total);

        setPagination({
          ...response?.data?.meta?.pagination,
          pageSize: 10,
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    onSearch();
  };

  const deleteItem = async (id) => {
    try {
      const response = await axios.delete(`budget-tracker-phases/${id}`);

      if (response?.data) {
        notification["success"]({
          message: `Remove ${config?.entityNames?.singular}`,
          description: `Remove ${config?.entityNames?.singular} successfully!`,
        });

        refreshData();
      } else {
        throw new Error();
      }
    } catch (error) {
      notification["error"]({
        message: `Remove ${config?.entityNames?.singular}`,
        description: `Remove ${config?.entityNames?.singular} failed!`,
      });
    }
  };

  const getColumnFilterProps = ({ dataIndex, references = {} }) => {
    if (typeof references?.fieldName === "function") {
      const transformer = references?.fieldName;

      return {
        render: (data) => transformer(data?.data?.attributes) || "N/A",
      };
    } else {
      return {
        render: (data) =>
          data?.data?.attributes?.[references?.fieldName] || "N/A",
      };
    }
  };

  const getColumnProps = (column) => {
    if (column?.references) {
      return getColumnFilterProps(column);
    }

    return column;
  };

  const onSearch = () => {
    setSearched(true);

    fetchData({
      name: {
        $containsi: searchValues?.keyword?.toLowerCase(),
      },
    });
  };

  const onReset = () => {
    setSearchValues({});
    fetchData(null);
    setSearched(false);
  };

  const getResultsMessage = () => {
    if (!_.isEmpty(searchValues) && !loading && searched) {
      return total > 0 ? (
        <span>
          <strong>{total}</strong> matched results
        </span>
      ) : (
        <span>No matched results</span>
      );
    }

    return (
      <span>
        <strong>{total}</strong> total records
      </span>
    );
  };

  const barConfig = {
    data: chartData,
    isStack: true,
    xField: 'name',
    yField: 'value',
    seriesField: 'type',
    label: {
      position: 'middle',
      layout: [
        { type: 'interval-adjust-position' },
        { type: 'interval-hide-overlap' },
        { type: 'adjust-color' },
      ],
    },
    yAxis: {
      label: {
        formatter: v => v.toLocaleString(),
      },
    },
    tooltip: {
      formatter: datum => ({ name: datum.type, value: datum.value.toLocaleString() }),
    },
    legend: {
      position: 'top-left',
    },
  };


  const exportToExcel = () => {
    const tables = budgetTableRef.current.querySelectorAll('table');
    const workbook = XLSX.utils.book_new();
    const worksheet = {};

    let currentColOffset = 0;
    let maxRowCount = 0;

    tables.forEach((table, tableIndex) => {
      const tempSheet = XLSX.utils.table_to_sheet(table);
      const range = XLSX.utils.decode_range(tempSheet['!ref']);
      const numRows = range.e.r - range.s.r + 1;
      const numCols = range.e.c - range.s.c + 1;

      maxRowCount = Math.max(maxRowCount, numRows);

      // Shift cells to the right based on the current column offset
      for (let R = range.s.r; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
          const cell = tempSheet[cellAddress];
          if (cell) {
            const newCellAddress = XLSX.utils.encode_cell({
              r: R,
              c: C + currentColOffset,
            });
            worksheet[newCellAddress] = { ...cell };
          }
        }
      }

      // Update the column offset for the next table, adding 1 for a spacer column
      currentColOffset += numCols + 1;
    });

    // Set the worksheet range
    worksheet['!ref'] = XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: maxRowCount - 1, c: currentColOffset - 1 },
    });

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Budget Tracker');
    XLSX.writeFile(workbook, 'Budget-Tracker.xlsx');
  };

  // Function to calculate totals for numerical fields
  const calculateTotal = (item, field) => {
    let total = 0;
    Object.values(item.sub_milestone).forEach((subMilestones) => {
      subMilestones.forEach((subItem) => {
        total += parseFloat(subItem[field]) || 0;
      });
    });
    return total;
  };

  const calculateGrandTotal = (item) => {
    const fields = [
      // 'estimated_budget',
      // 'actual_budget',
      'actual_labour_cost',
      'actual_material_cost',
    ];
    let grandTotal = 0;

    fields.forEach((field) => {
      grandTotal += calculateTotal(item, field);
    });

    return grandTotal;
  };


  useEffect(() => {
    fetchData(filters);
  }, []);

  console.log('Fetching records', data, data[data?.length - 1])

  return (
    <>
      <DataTable
        data={data}
        config={{
          ...config,
          columns: config?.columns
            ?.map((column) => ({
              ...column,
              ...getColumnProps(column),
            }))
            ?.concat({
              title: "Actions",
              fixed: "right",
              width: 100,
              selectable: false,
              render: ({ id: ro_id }) => {
                return (
                  <Space>
                    <Tooltip
                      placement="bottom"
                      title={`Edit ${config?.entityNames?.singular}`}
                    >
                      <Button
                        icon={<EditOutlined />}
                        onClick={() =>
                          navigate(
                            `/quick-projects/${config?.slugs?.singular}/edit/${id}?project=${project}&tracker=${ro_id}`
                          )
                        }
                      />
                    </Tooltip>

                    <Popconfirm
                      title={`Are you sure to remove this ${config?.entityNames?.singular}?`}
                      okText="Yes"
                      cancelText="No"
                      onConfirm={() => deleteItem(ro_id)}
                    >
                      <Tooltip
                        placement="bottom"
                        title={`Remove ${config?.entityNames?.singular}`}
                      >
                        <Button type="danger" icon={<DeleteOutlined />} />
                      </Tooltip>
                    </Popconfirm>
                  </Space>
                );
              },
            }),
        }}
        loading={loading}
        pagination={pagination}
        actions={{
          onAdd: () => navigate(`/quick-projects/${config?.slugs?.singular}/add/${id}?project=${project}&tracker=${data[data?.length - 1]?.id}`),
          onRefresh: refreshData,
        }}
        Toolbar={
          <div className="toolbar">
            <Input
              value={searchValues?.keyword}
              placeholder="Search for keyword..."
              onChange={(e) =>
                setSearchValues((prev) => ({
                  ...prev,
                  keyword: e.target.value,
                }))
              }
            />

            <div className="toolbar-buttons">
              <p className="toolbar-results">{getResultsMessage()}</p>

              <Space>
                <Button onClick={onReset}>Reset</Button>
                <Button type="primary" onClick={onSearch}>
                  Search
                </Button>
                <Button onClick={exportToExcel}>Generate Excel</Button>
              </Space>
            </div>
          </div>
        }
        buttons={
          <div>
            <Tooltip placement="top" title="Add new item">
              <Button
                icon={<PlusOutlined />}
                onClick={() => navigate(`/quick-projects/${config?.slugs?.singular}/add/${id}?project=${project}&tracker=${data[data?.length - 1]?.id}`)}
              />
            </Tooltip>
          </div>
        }
      />

      <div id="barGraph">
        <Column {...barConfig} />
      </div>

      <div style={{ display: 'none' }}>
        <div ref={budgetTableRef} style={{ display: 'flex', flexDirection: 'row' }}>
          {data?.map((item, index) => (
            <table key={index} style={{ marginRight: '100px', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th colSpan="5" style={{ fontSize: '24px' }}>R{index}</th>
                </tr>
                <tr></tr>
                <tr style={{ textAlign: 'center' }}>
                  <th>Sub-Milestone</th>
                  <th></th>
                  <th>LABOUR COST</th>
                  <th>MATERIAL COST</th>
                  <th>TOTAL COST</th>
                  <th></th>
                  <th>ESTIMATED BUDGET</th>
                  <th>ACTUAL BUDGET</th>
                  <th>COST PER SQ FT On CONSTRUCTION AREA</th>
                  <th>COST PER SQ FT On CARPET AREA</th>
                  <th></th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(item.sub_milestone).map(([milestoneId, subMilestones]) => {

                  console.log('sub----------milestone', item);

                  return (
                    <React.Fragment key={milestoneId}>
                      {/* Milestone row */}
                      <tr></tr>
                      <tr>
                        <td colSpan="5" style={{ fontWeight: '600', fontSize: '20px' }}>
                          {item?.milestone?.data?.find(
                            (milestoneItem) => milestoneItem?.id == milestoneId
                          )?.attributes?.name}
                        </td>
                      </tr>
                      <tr></tr>
                      {/* Sub-milestones under this milestone */}
                      {subMilestones?.map((subItem, subIndex) => (
                        <tr key={subIndex} style={{ textAlign: 'center' }}>
                          <td></td>
                          <td>{subItem.sub_milestone}</td>
                          <td>{subItem.actual_labour_cost}</td>
                          <td>{subItem.actual_material_cost}</td>
                          <td>{Number(subItem.actual_labour_cost) + Number(subItem.actual_material_cost)}</td>
                          <td></td>
                          <td>{subItem.estimated_budget}</td>
                          <td>{subItem.actual_budget}</td>
                          <td>{item.construction_area_cost}</td>
                          <td>{item.carpet_area_cost}</td>
                          <td></td>
                          <td></td>
                        </tr>
                      ))}
                    </React.Fragment>
                  )
                })}
                {/* Total row */}
                <tr></tr>
                <tr style={{ textAlign: 'center' }}>
                  <td style={{ fontWeight: 'bold' }}>Total</td>
                  <td></td>
                  <td></td>
                  <td>{calculateTotal(item, 'actual_labour_cost')}</td>
                  <td>{calculateTotal(item, 'actual_material_cost')}</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td>{calculateTotal(item, 'estimated_budget')}</td>
                  <td>{calculateTotal(item, 'actual_budget')}</td>
                </tr>

                <tr></tr>
                <tr></tr>
                <tr></tr>
                {/* <tr>
                  <td style={{ fontWeight: 'bold' }}>Grand Total</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td colSpan="4">{calculateGrandTotal(item)}</td>
                </tr> */}
              </tbody>
            </table>
          ))}
        </div>
      </div>
    </>
  );
};

export default BudgetTrackerProjectList;
