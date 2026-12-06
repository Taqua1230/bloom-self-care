// TAB 3 - My Product Shelf (Cloud Firestore)
// A DIFFERENT entity from SQLite: beauty products, in the "products" collection.
// Insert, update and delete documents by their IDs through productRepository.
// For opened products, Bloom calculates until when they are good to use.

import { useEffect, useState } from "react";
import { View, Text, TextInput, Switch, ScrollView, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { productRepository } from "../data/productRepository";
import { connectToCloud } from "../services/authService";
import { validateProduct, createProduct, getExpiryInfo, PRODUCT_TYPES } from "../domain/product";
import { todayString } from "../domain/dates";
import OptionPicker from "../components/OptionPicker";
import BloomButton from "../components/BloomButton";
import EmptyState from "../components/EmptyState";
import { COLORS, CATEGORY_ICONS } from "../constants/theme";

const EMPTY_FORM = {
  name: "",
  brand: "",
  type: "Skincare",
  price: "",
  opened: false,
  openedDate: "",
  monthsAfterOpening: "12",
};

// Badge colors for each expiry level
const LEVEL_COLORS = {
  sealed: COLORS.lavender,
  opened: COLORS.blush,
  ok: COLORS.sage,
  soon: COLORS.warning,
  expired: COLORS.danger,
};

export default function ProductShelf() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("connecting"); // connecting | ready | error
  const [errorText, setErrorText] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedId, setSelectedId] = useState(null); // null = adding, text = editing
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const today = todayString();

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  // Turning "Already opened" on fills today's date as a helpful default
  function changeOpened(value) {
    setForm((previous) => ({
      ...previous,
      opened: value,
      openedDate: value && previous.openedDate === "" ? todayString() : previous.openedDate,
    }));
  }

  // Connect (anonymous sign-in), then listen to the products in real time
  useEffect(() => {
    let unsubscribe = null;

    connectToCloud()
      .then(() => {
        unsubscribe = productRepository.listen(
          (data) => {
            setProducts(data);
            setStatus("ready");
          },
          (error) => {
            setStatus("error");
            setErrorText(error.message);
          }
        );
      })
      .catch((error) => {
        setStatus("error");
        setErrorText(error.message);
      });

    // Stop listening when the screen is removed
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  function clearForm() {
    setForm(EMPTY_FORM);
    setSelectedId(null);
  }

  // CREATE or UPDATE
  async function saveProduct() {
    const errorMessage = validateProduct(form, todayString());
    if (errorMessage) {
      Alert.alert("Invalid input", errorMessage);
      return;
    }

    setBusy(true);
    try {
      const product = createProduct(form);

      if (selectedId === null) {
        await productRepository.add(product);
        setMessage(`"${product.name}" was added to your shelf.`);
      } else {
        await productRepository.update(selectedId, product);
        setMessage(`"${product.name}" was updated.`);
      }
      clearForm();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setBusy(false);
    }
  }

  function editProduct(product) {
    setSelectedId(product.id);
    setMessage("");
    setForm({
      name: product.name,
      brand: product.brand,
      type: product.type,
      price: String(product.price),
      opened: product.opened,
      openedDate: product.openedDate || "",
      monthsAfterOpening: product.monthsAfterOpening ? String(product.monthsAfterOpening) : "12",
    });
  }

  async function removeProduct(id) {
    setBusy(true);
    try {
      await productRepository.remove(id);
      if (selectedId === id) clearForm();
      setMessage("Product deleted.");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(product) {
    Alert.alert("Delete product", `Remove "${product.name}" from your shelf?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => removeProduct(product.id) },
    ]);
  }

  // How many products need attention (calculated, not stored)
  const needAttention = products.filter((product) => {
    const level = getExpiryInfo(product, today).level;
    return level === "soon" || level === "expired";
  }).length;

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <View style={styles.form}>
        <Text style={styles.formTitle}>
          {selectedId === null ? "Add a product" : "Edit product"}
        </Text>

        <Text style={styles.label}>Product name</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Hydrating cleanser"
          placeholderTextColor={COLORS.muted}
          value={form.name}
          onChangeText={(value) => updateField("name", value)}
          maxLength={40}
        />

        <Text style={styles.label}>Brand</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: CeraVe"
          placeholderTextColor={COLORS.muted}
          value={form.brand}
          onChangeText={(value) => updateField("brand", value)}
          maxLength={30}
        />

        <Text style={styles.label}>Type</Text>
        <OptionPicker options={PRODUCT_TYPES} value={form.type} onChange={(value) => updateField("type", value)} />

        <Text style={styles.label}>Price (NIS)</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 45"
          placeholderTextColor={COLORS.muted}
          value={form.price}
          onChangeText={(value) => updateField("price", value)}
          keyboardType="decimal-pad"
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Already opened</Text>
          <Switch
            value={form.opened}
            onValueChange={changeOpened}
            trackColor={{ true: COLORS.sage, false: COLORS.border }}
            thumbColor={form.opened ? COLORS.rose : COLORS.white}
          />
        </View>

        {/* Opening date and "use within" appear only for opened products */}
        {form.opened && (
          <View style={styles.pairRow}>
            <View style={{ flex: 1.3 }}>
              <Text style={styles.label}>Opened on</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.muted}
                value={form.openedDate}
                onChangeText={(value) => updateField("openedDate", value)}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Use within (months)</Text>
              <TextInput
                style={styles.input}
                placeholder="12"
                placeholderTextColor={COLORS.muted}
                value={form.monthsAfterOpening}
                onChangeText={(value) => updateField("monthsAfterOpening", value)}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
          </View>
        )}

        {form.opened && (
          <Text style={styles.help}>
            Tip: look for the open-jar symbol on the package, like "12M".
          </Text>
        )}

        <BloomButton
          title={selectedId === null ? "Add Product" : "Update Product"}
          icon={selectedId === null ? "add" : "checkmark"}
          onPress={saveProduct}
          disabled={busy || status !== "ready"}
        />

        {selectedId !== null && (
          <BloomButton title="Cancel" variant="light" onPress={clearForm} disabled={busy} />
        )}

        {message !== "" && <Text style={styles.message}>{message}</Text>}
      </View>

      <Text style={styles.title}>On my shelf ({products.length})</Text>

      {needAttention > 0 && (
        <View style={styles.alertBox}>
          <Ionicons name="alert-circle-outline" size={22} color={COLORS.danger} />
          <Text style={styles.alertText}>
            {needAttention} {needAttention === 1 ? "product needs" : "products need"} your attention.
          </Text>
        </View>
      )}

      {status === "connecting" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.rose} />
          <Text style={styles.muted}>Connecting to the cloud...</Text>
        </View>
      )}

      {status === "error" && (
        <EmptyState icon="cloud-offline-outline" title="Cloud not available" message={errorText} />
      )}

      {status === "ready" && products.length === 0 && (
        <EmptyState
          icon="cloud-outline"
          title="Your shelf is empty"
          message="Add your products to know when each one should be used up."
        />
      )}

      {products.map((product) => {
        const expiry = getExpiryInfo(product, today);

        return (
          <View key={product.id} style={[styles.card, selectedId === product.id && styles.selectedCard]}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name={CATEGORY_ICONS[product.type] || "cube-outline"} size={22} color={COLORS.rose} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{product.name}</Text>
                <Text style={styles.muted}>{product.brand} · {product.type}</Text>
              </View>
              <Text style={styles.price}>{product.price} NIS</Text>
            </View>

            <Text
              style={[
                styles.badge,
                { backgroundColor: LEVEL_COLORS[expiry.level] },
                expiry.level === "expired" && { color: COLORS.white },
              ]}
            >
              {expiry.label}
            </Text>

            <View style={styles.buttons}>
              <BloomButton small title="Edit" icon="create-outline" variant="light" onPress={() => editProduct(product)} disabled={busy} />
              <BloomButton small title="Delete" icon="trash-outline" variant="danger" onPress={() => confirmDelete(product)} disabled={busy} />
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontWeight: "600",
    color: COLORS.text,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 13,
    backgroundColor: COLORS.cream,
    color: COLORS.text,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pairRow: {
    flexDirection: "row",
    gap: 12,
  },
  help: {
    marginTop: 8,
    fontSize: 13,
    fontStyle: "italic",
    color: COLORS.muted,
  },
  message: {
    marginTop: 12,
    textAlign: "center",
    color: COLORS.rose,
    fontWeight: "600",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginVertical: 14,
  },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: COLORS.warning,
  },
  alertText: {
    flex: 1,
    color: COLORS.text,
    fontWeight: "600",
  },
  center: {
    alignItems: "center",
    gap: 10,
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: COLORS.rose,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.lavender,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },
  muted: {
    marginTop: 3,
    color: COLORS.muted,
  },
  price: {
    fontWeight: "bold",
    color: COLORS.rose,
  },
  badge: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
    color: COLORS.text,
    fontWeight: "600",
    fontSize: 12,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
  },
});
