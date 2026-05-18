import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError() {
    return { hasError: true };
  }

  public componentDidCatch(error: Error) {
    console.error("Campus Shuttle Tracker error", error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Campus Shuttle Tracker</Text>
          <Text style={styles.text}>A rendering error occurred. Retry the session.</Text>
          <Pressable onPress={() => this.setState({ hasError: false })} style={styles.button}>
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#020617",
  },
  title: {
    color: "#F8FAFC",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 12,
  },
  text: {
    color: "#CBD5E1",
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2667FF",
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
