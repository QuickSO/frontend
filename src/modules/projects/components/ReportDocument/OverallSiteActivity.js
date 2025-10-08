import { Text, View } from "@react-pdf/renderer";
import styles from "./styles";

const OverallSiteActivity = ({ data }) => {
  return (
    <View style={styles.stats}>
      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.tasks_updated}</Text>
        <Text style={styles.cardTitle}>In Progress</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.issues}</Text>
        <Text style={styles.cardTitle}>Late</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.attendance_logs}</Text>
        <Text style={styles.cardTitle}>Completed</Text>
      </View>
    </View>
  );
};

export default OverallSiteActivity;
