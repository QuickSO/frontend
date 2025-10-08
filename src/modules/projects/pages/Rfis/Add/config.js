import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-projects/dashboard",
      title: "Home",
    },
    {
      path: `/quick-projects/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Add New ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 12,
      component: "input",
      label: "RFI Number",
      name: "rfi_number",
      placeholder: "RFI Mumber",
    },
    {
      span: 12,
      component: "select",
      label: "Project",
      name: "project",
      placeholder: "Select project",
      required: true,
      rules: [
        {
          required: true,
          message: "Project is required!",
        },
      ],
    },
    {
      span: 24,
      component: "input",
      label: "Description of work",
      name: "work_desc",
      placeholder: "Description of work"
    },
    {
      span: 12,
      component: "select",
      label: "Description of task",
      name: "task_description",
      placeholder: "Select the description of task",
    },
    {
      span: 12,
      component: "date",
      label: "Inspection Date",
      name: "inspection_date",
      required: true,
      placeholder: "Select Inspection date",
      rules: [
        {
          required: true,
          message: "Inspection date is required!",
        },
      ],
    },
    {
      span: 12,
      component: "date",
      label: "Submission Date",
      name: "submission_date",
      required: true,
      placeholder: "Select Submission",
      rules: [
        {
          required: true,
          message: "Submission date is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Structure ID",
      name: "structure_id",
      placeholder: "Structure ID"
    },
    {
      span: 12,
      component: "input",
      label: "Contractor name",
      name: "company_name",
      placeholder: "J Kumar Infraprojects Pvt Ltd",
      defaultValue: "J Kumar Infraprojects Pvt Ltd",
      disabled: true, // makes it read-only
    },
    {
      span: 12,
      component: "input",
      label: "Type",
      name: "type",
      placeholder: "BVI/NSP",
      defaultValue: "BVI/NSP",
      disabled: true, 
    },

    {
      span: 12,
      component: "select",
      label: "Assigned to",
      name: "assigned_to",
      placeholder: "Assigned To"
    },
    {
      span: 12,
      component: "select",
      label: "Verified By",
      name: "verified_by",
      placeholder: "Verified_by"
    },
    {
      span: 12,
      component: "input",
      label: "Chainage From",
      name: "chainage_from",
      placeholder: "5.2Km"
    },
    {
      span: 12,
      component: "input",
      label: "Chainage To",
      name: "chainage_to",
      placeholder: "6.2Km"
    },
    {
      span: 12,
      component: "time",
      label: "Inspection Time",
      name: "inspection_time",
      placeholder: "13:00"
    },
    {
      span: 12,
      component: "input",
      label: "Length",
      name: "length",
      placeholder: "2km"
    },
    {
      span: 12,
      component: "input",
      label: "Side",
      name: "side",
      placeholder: "Right"
    },
    {
      span: 12,
      component: "uploader",
      label: "Upload",
      name: "drawing_rfi",
      placeholder: "Upload",
      multiple: true,
    },

    {
      span: 24,
      component: "editor",
      label: "Remarks",
      name: "remarks",
      placeholder: "Enter Remarks",
      rows: 10,
    },
  ],

  actions: {

    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: {
            ...values,
            uid: v4(),
            submission_date: formatDateOnly(values.submission_date),
            inspection_date: formatDateOnly(values.inspection_date),
            inspection_time: formatTimeOnly(values.inspection_time),

            drawing_rfi: values?.drawing_rfi ? values?.drawing_rfi : null,
            company_name: "J Kumar Infraprojects Pvt Ltd",
            type: "BVI/NSP",
          },
        });

        if (response?.data) {
          return {
            success: true,
            message: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`,
        };
      }
    }
  },
});
const formatDateOnly = (date) => {
  if (!date) return null;
  return new Date(date).toISOString().split("T")[0]; // "YYYY-MM-DD"
};
const formatTimeOnly = (dateTime) => {
  if (!dateTime) return null;
  const d = new Date(dateTime);
  return d.toISOString().split("T")[1].slice(0, 12); // "HH:mm:ss.SSS"
};
