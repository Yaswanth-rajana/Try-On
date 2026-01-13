const { Client } = require("@gradio/client");

async function checkApi() {
    try {
        console.log("Connecting to yisol/IDM-VTON...");
        const client = await Client.connect("https://yisol-idm-vton.hf.space");
        const apiInfo = await client.view_api();
        console.log("API Info:", JSON.stringify(apiInfo, null, 2));
    } catch (e) {
        console.error("Error connecting:", e);
    }
}

checkApi();
