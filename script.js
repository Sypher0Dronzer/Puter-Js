{
  /* <script> */
}
let selectedModel = "claude-3-5-sonnet";

function showTab(tabName) {
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  document.getElementById(tabName).classList.add("active");
  event.target.classList.add("active");
}

function selectModel(model) {
  selectedModel = model;
  document.querySelectorAll(".model-option").forEach((option) => {
    option.classList.remove("selected");
  });
  event.target.closest(".model-option").classList.add("selected");
}

async function generateAI() {
  const prompt = document.getElementById("aiPrompt").value;
  const output = document.getElementById("aiOutput");
  output.innerHTML = '<div class="loading"></div> Generating response...';

  try {
    const response = await puter.ai.chat(prompt, { model: selectedModel });
    // Response can be a string or object with message property
    const text =
      typeof response === "string"
        ? response
        : response.message || response.text || JSON.stringify(response.message.content);
    output.innerHTML = `<div class="success-box"><strong>Model: ${selectedModel}</strong></div>${response.message.content[0].text}`;
    console.log(response.message.content[0].text);
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function streamAI() {
  const prompt = document.getElementById("aiPrompt").value;
  const output = document.getElementById("aiOutput");
  output.innerHTML = '<div class="loading"></div> Streaming response...';

  try {
    const stream = await puter.ai.chat(prompt, {
      model: selectedModel,
      stream: true,
    });

    output.innerHTML = `<div class="info-box"><strong>Model: ${selectedModel}</strong> (Streaming)</div>`;

    for await (const chunk of stream) {
      const text =
        typeof chunk === "string"
          ? chunk
          : chunk.message || chunk.text || chunk.delta || "";
      output.innerHTML += text;
    }
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function createFile() {
  const name = document.getElementById("fileName").value;
  const content = document.getElementById("fileContent").value;
  const output = document.getElementById("fileOutput");

  try {
    await puter.fs.write(name, content);
    output.innerHTML = `<div class="success-box">✅ File "${name}" created successfully!</div>`;
    listFiles();
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function readFile() {
  const name = document.getElementById("readFileName").value;
  const output = document.getElementById("fileOutput");

  try {
    const content = await puter.fs.read(name);
    output.innerHTML = `<div class="success-box"><strong>File: ${name}</strong></div><pre>${content}</pre>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function listFiles() {
  const list = document.getElementById("fileList");

  try {
    const files = await puter.fs.readdir("/");
    list.innerHTML = files
      .map(
        (file) => `
                    <li class="file-item">
                        <span>📄 ${file.name}</span>
                        <button onclick="deleteFile('${file.name}')">Delete</button>
                    </li>
                `
      )
      .join("");
  } catch (error) {
    list.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function deleteFile(name) {
  try {
    await puter.fs.delete(name);
    listFiles();
  } catch (error) {
    alert("Error deleting file: " + error.message);
  }
}

async function deleteAllFiles() {
  if (!confirm("Delete all files?")) return;

  try {
    const files = await puter.fs.readdir("/");
    for (const file of files) {
      await puter.fs.delete(file.name);
    }
    listFiles();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function setKV() {
  const key = document.getElementById("kvKey").value;
  const value = document.getElementById("kvValue").value;
  const output = document.getElementById("kvOutput");

  try {
    await puter.kv.set(key, value);
    output.innerHTML = `<div class="success-box">✅ Saved: ${key} = ${value}</div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function getKV() {
  const key = document.getElementById("kvGetKey").value;
  const output = document.getElementById("kvOutput");

  try {
    const value = await puter.kv.get(key);
    output.innerHTML = `<div class="success-box"><strong>${key}:</strong> ${value}</div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function listKV() {
  const output = document.getElementById("kvOutput");

  try {
    const keys = await puter.kv.list();
    output.innerHTML = `<div class="info-box"><strong>All Keys:</strong><br>${
      keys.join(", ") || "No keys found"
    }</div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function flushKV() {
  if (!confirm("Delete all key-value pairs?")) return;
  const output = document.getElementById("kvOutput");

  try {
    await puter.kv.flush();
    output.innerHTML = `<div class="success-box">✅ All keys deleted</div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function deploySite() {
  const name = document.getElementById("siteName").value;
  const html = document.getElementById("siteHTML").value;
  const output = document.getElementById("hostingOutput");

  try {
    // Create index.html
    await puter.fs.write(`${name}/index.html`, html);

    // Deploy using hosting API
    const site = await puter.hosting.create(name);

    output.innerHTML = `<div class="success-box">
                    ✅ Site deployed!<br>
                    <strong>URL:</strong> <a href="${site.url}" target="_blank">${site.url}</a>
                </div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function listSites() {
  const output = document.getElementById("hostingOutput");

  try {
    const sites = await puter.hosting.list();
    output.innerHTML = `<div class="info-box">
                    <strong>Your Sites:</strong><br>
                    ${
                      sites
                        .map(
                          (site) =>
                            `<a href="${site.url}" target="_blank">${site.name}</a>`
                        )
                        .join("<br>") || "No sites yet"
                    }
                </div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function showUserInfo() {
  const output = document.getElementById("userOutput");

  try {
    const user = await puter.auth.getUser();
    output.innerHTML = `<div class="success-box">
                    <strong>Username:</strong> ${user.username}<br>
                    <strong>Email:</strong> ${user.email || "Not set"}<br>
                    <strong>UUID:</strong> ${user.uuid}<br>
                    <strong>Account Created:</strong> ${new Date(
                      user.created
                    ).toLocaleString()}
                </div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function checkAuth() {
  const output = document.getElementById("userOutput");

  try {
    const isAuth = await puter.auth.isSignedIn();
    output.innerHTML = `<div class="info-box">
                    <strong>Authentication Status:</strong> ${
                      isAuth ? "✅ Signed In" : "❌ Not Signed In"
                    }
                </div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

async function signOut() {
  try {
    await puter.auth.signOut();
    document.getElementById(
      "userOutput"
    ).innerHTML = `<div class="success-box">✅ Signed out successfully</div>`;
  } catch (error) {
    alert("Error: " + error.message);
  }
}

async function launchApp(appName) {
  const output = document.getElementById("appsOutput");

  try {
    await puter.ui.launchApp(appName);
    output.innerHTML = `<div class="success-box">✅ Launched ${appName}</div>`;
  } catch (error) {
    output.innerHTML = `<div class="error-box">Error: ${error.message}</div>`;
  }
}

// Initialize on load
window.addEventListener("load", () => {
  console.log("Puter.js Showcase loaded! Ready to explore all features.");
});
// </script>
