const API_KEY = "bgAZrGcSvZ6ffNwRcMo0"; // User provided key
const MODEL_ID = "recycle-trash-tlwso-o7mnu"; // User provided model
const VERSION = "1";

export const detectObjects = async (base64Image: string) => {
  // Remove data URL prefix if present
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

  try {
    const response = await fetch(
      `https://detect.roboflow.com/${MODEL_ID}/${VERSION}?api_key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: cleanBase64,
      }
    );

    if (!response.ok) {
      throw new Error(`Roboflow API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.predictions;
  } catch (error) {
    console.error("Error calling Roboflow:", error);
    throw error;
  }
};