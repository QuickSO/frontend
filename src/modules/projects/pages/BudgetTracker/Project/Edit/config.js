import { axios } from "../../../../../../App";
import config from "../../config";
import { v4 } from "uuid";
import { handleApiError } from "../../../../../../utils/helpers/api-error.helper";


export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-Edit`,
  title: `Edit ${config?.entityNames?.singular}`,
  pageTitle: `Edit ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-stocks/dashboard",
      title: "Home",
    },
    {
      path: `/quick-stocks/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Edit ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 24,
      component: "select",
      label: "Milestones",
      name: "task",
      placeholder: "Select Milestone",
      selectable: true,
      required: true,
      rules: [
        {
          required: true,
          message: "Milestone is required!",
        },
      ],
      mode: "multiple",
    },

  ],
  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.singular}`),
    onFinish: async (values, data) => {
      try {
        const response = await axios.put(`/budget-tracker-phases/${data?.id}`, {
          data: {
            ...values,
            uid: v4(),
          },
        });

        if (response?.data) {
          return {
            success: true,
            message: `Edit ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        const errorResult = handleApiError(error, 'Update', 'budget-tracker-phases');
        
        return {
          success: false,
          message: errorResult.isPermissionError ? errorResult.message : `Edit ${config?.entityNames?.singular?.toLowerCase()} failed! ${errorResult.message}`,
        };
      }
    },
  },
});
