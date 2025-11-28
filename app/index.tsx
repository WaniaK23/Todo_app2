import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Task = {
  id: string;
  text: string;
  completed: boolean;
};

export default function App() {
  const [task, setTask] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);

  // Load tasks on app start
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem("TASKS");
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.log("Error loading tasks:", error);
    }
  };

  const saveTasks = async (updated: Task[]) => {
    try {
      await AsyncStorage.setItem("TASKS", JSON.stringify(updated));
    } catch (error) {
      console.log("Error saving tasks:", error);
    }
  };

  const addTask = () => {
    if (!task.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      text: task,
      completed: false,
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    saveTasks(updated);
    setTask("");
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTasks(updated);
    saveTasks(updated);
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    saveTasks(updated);
  };

  const renderTask = ({ item }: { item: Task }) => (
    <TouchableOpacity
      onPress={() => toggleTask(item.id)}
      style={{
        padding: 12,
        marginVertical: 6,
        backgroundColor: "#f3f3f3",
        borderRadius: 8,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          fontSize: 18,
          textDecorationLine: item.completed ? "line-through" : "none",
        }}
      >
        {item.text}
      </Text>

      <TouchableOpacity
        onPress={() => deleteTask(item.id)}
        style={{
          padding: 6,
          backgroundColor: "#ff4d4d",
          borderRadius: 5,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 30, fontWeight: "bold", marginBottom: 20 }}>
        Todo App
      </Text>

      <View style={{ flexDirection: "row", marginBottom: 20 }}>
        <TextInput
          value={task}
          onChangeText={setTask}
          placeholder="Enter a task"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 12,
            borderRadius: 8,
          }}
        />

        <TouchableOpacity
          onPress={addTask}
          style={{
            marginLeft: 10,
            backgroundColor: "#4CAF50",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
      />
    </View>
  );
}
