export async function getRoomData(unit_id) {
    const API_URL = "https://01ku7q3zv5.execute-api.us-east-1.amazonaws.com/getData";

    try {
      const res = await fetch(`${API_URL}/getData?unit_id=${unit_id}`);
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("API Error:", error);
      return null;
    }
  }