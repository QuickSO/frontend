import React, { useState, useEffect } from "react";
import { DataTable } from "../../../components";
import { useLocation, useNavigate } from "react-router-dom";
import { Space, Button, Popconfirm, Tooltip, notification, Input } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import qs from "qs";
import config from "./config";
import { axios } from "../../../../../App";
import _ from "lodash";
import { useSelector } from "react-redux";
import { MAX_PAGINATION_LIMIT } from "../../../../../constants";

const Page = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageSize: 10 });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({});
  const [searched, setSearched] = useState(false);
  const { user } = useSelector((state) => state?.auth);

  //   Use Employee ID for all relation filters

  const str = (v) => (typeof v === "string" ? v.trim().toLowerCase() : "");
  const hasContractorsRole = (u) => {
    // Support both Strapi relation shape and plain arrays
    const items = Array.isArray(u?.app_roles?.data)
      ? u.app_roles.data
      : Array.isArray(u?.app_roles)
        ? u.app_roles
        : [];

    return items.some((r) => {
      // Strapi relation -> r.attributes.name; plain -> r.name
      const name = r?.attributes?.name ?? r?.name ?? "";
      return str(name) === "contractors";
    });
  };

  const employeeId = user?.employee?.id;
  const isAdmin = !!user?.is_admin;
  const currentUid = user?.employee?.uid || user?.uid;
  const isContractor = hasContractorsRole(user);


  const fetchData = async (params = null) => {
    try {
      setLoading(true);

      const queryObject = {
        populate: "*",
        sort: ["rfi_number:asc"],
        pagination: { limit: MAX_PAGINATION_LIMIT },
      };

      if (!_.isEmpty(params)) queryObject["filters"] = params;

      const response = await axios.get(
        `${config?.slugs?.plural}?${qs.stringify(queryObject)}`
      );

      if (response?.data) {
        setData(
          response?.data?.data?.map((item) => ({
            id: item?.id,
            ...item?.attributes,
          }))
        );

        setTotal(response?.data?.meta?.pagination?.total);
        setPagination({ ...response?.data?.meta?.pagination, pageSize: 10 });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    await onSearch();
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`${config?.slugs?.plural}/${id}`);

      notification["success"]({
        message: `Remove ${config?.entityNames?.singular}`,
        description: `Remove ${config?.entityNames?.singular} successfully!`,
      });

      await refreshData();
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
      return { render: (data) => transformer(data?.data?.attributes) || "N/A" };
    } else {
      return {
        render: (data) => data?.data?.attributes?.[references?.fieldName] || "N/A",
      };
    }
  };

  const getColumnProps = (column) => {
    if (column?.references) return getColumnFilterProps(column);
    return column;
  };

  // --- build the search filter without adding empty objects into $and
  const onSearch = (keyword) => {
    setSearched(true);
    const kw = searchValues?.keyword ?? keyword;

    const andFilters = [];

    // keyword block
    andFilters.push({
      $or: [
        { rfi_number: { $containsi: kw } },
        { project: { name: { $containsi: kw } } },
      ],
    });

    // role block (skip if admin)
    const roleFilter = getFiltersForRoles();
    if (roleFilter && Object.keys(roleFilter).length) {
      andFilters.push(roleFilter);
    }

    fetchData(andFilters.length ? { $and: andFilters } : undefined);
  };

  const onReset = () => {
    setSearchValues({});
    fetchData(getFiltersForRoles());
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


  // Only employeeId-based filter on assigned_to. No sub_contractor. No UID fallback.
  const getFiltersForRoles = () => {
    // Admin sees everything
    if (isAdmin || user?.is_admin) return {};

    // Prefer strict employee.id; if missing, return empty result
    if (employeeId) {
      return { assigned_to: { id: { $eq: employeeId } } };
    }

    // No employee id available -> no results (change to {} if you prefer showing all)
    return { id: { $in: [] } };
  };

  useEffect(() => {
    if (location?.state?.data?.name) {
      const kw = location.state.data.name?.split("-")?.[1]?.trim();
      setSearchValues({ keyword: kw });
      onSearch(kw);
    } else {
      fetchData(getFiltersForRoles());
    }
    //  eslint-disable-next-line react-hooks/exhaustive-deps
    console.log(">>>>>>>>>>>", isContractor)
  }, [location?.state?.data]);

  // Only assignee can edit while pending (admins always can)
  const canEditRow = (row) => {
    // Admin OR Contractors: always allow
    if (isAdmin || isContractor) return true;

    // existing assignee + pending + date checks (unchanged)
    const assignedId = row?.assigned_to?.data?.id;
    let iAmAssignee = employeeId && assignedId && assignedId === employeeId;

    if (!iAmAssignee) {
      const assignedUid = row?.assigned_to?.data?.attributes?.uid;
      iAmAssignee = currentUid && assignedUid && assignedUid === currentUid;
    }

    const wf = row?.approval_workflow;
    const isPending =
      wf === "PENDING_STAGE_1" || wf === "PENDING_STAGE_2" || !wf;

    let dateOk = true;
    if (row?.due_date) {
      const actualStartDate = new Date(row.due_date);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      dateOk = actualStartDate >= today;
    }

    return iAmAssignee && isPending && dateOk;
  };



  return (
    <DataTable
      data={data}
      config={{
        ...config,
        columns: config?.columns
          ?.map((column) => ({ ...column, ...getColumnProps(column) }))
          ?.concat({
            title: "Actions",
            width: 120,
            selectable: false,
            render: (row) => {
              const allowEdit = canEditRow(row);

              return (
                <Space>
                  {allowEdit && (
                    <Tooltip
                      placement="bottom"
                      title={`Edit ${config?.entityNames?.singular}`}
                    >
                      <Button
                        icon={<EditOutlined />}
                        onClick={() =>
                          navigate(
                            `/quick-projects/${config?.slugs?.plural}/edit/${row.id}`
                          )
                        }
                      />
                    </Tooltip>
                  )}

                  <Popconfirm
                    title={`Are you sure to remove this ${config?.entityNames?.singular}?`}
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => deleteItem(row.id)}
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
        onAdd: () => navigate(`/quick-projects/${config?.slugs?.plural}/add`),
        onRefresh: refreshData,
      }}
      Toolbar={
        <div className="toolbar">
          <Input
            value={searchValues?.keyword}
            placeholder="Search for keyword..."
            onChange={(e) =>
              setSearchValues((prev) => ({ ...prev, keyword: e.target.value }))
            }
          />

          <div className="toolbar-buttons">
            <p className="toolbar-results">{getResultsMessage()}</p>

            <Space>
              <Button onClick={onReset}>Reset</Button>
              <Button type="primary" onClick={onSearch}>
                Search
              </Button>
            </Space>
          </div>
        </div>
      }
    />
  );
};

export default Page;
