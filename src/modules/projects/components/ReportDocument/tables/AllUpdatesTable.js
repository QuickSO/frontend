import { Text, View } from "@react-pdf/renderer";
import styles from "./styles";

const Table = ({ data = [] }) => {
  return (
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
            borderLeftWidth: 0,
          }}
        >
          <Text>Task No.</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
            flex: 3.2,
          }}
        >
          <Text>Task Name</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Today Progress</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text>Workers</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
            flex: 2,
          }}
        >
          <Text>Remarks</Text>
        </View>
      </View>

      <View style={styles.tableBody}>
        {data?.map((item, index) => (
          <View
            key={index}
            style={{
              ...styles.tableRow,
              borderBottomWidth: index === data?.length - 1 ? 0 : 1,
            }}
          >
            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
                borderLeftWidth: 0,
              }}
            >
              <Text>{item?.task_no}</Text>
            </View>

            <View style={{ ...styles.tableRowCell, flex: 3.2 }}>
              <Text style={styles.taskName}>{item?.task_name}</Text>
              <Text style={styles.secondaryText}>
                Start: {item?.start_date} - End: {item?.end_date}
              </Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>{item?.completion_progress}%</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>{item?.total_workers}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
                flex: 2,
              }}
            >
              <Text>{item?.remarks}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Table;
