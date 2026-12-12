const cardsContainer = document.getElementById("cardsContainer");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const exampleOutput = document.getElementById("exampleOutput");
const previewBox = document.getElementById("previewBox");
const resetButton = document.getElementById("resetButton");
const errorArea = document.getElementById("errorArea");
let cssProperties = [];
async function loadProperties() {

    try {

        const response = await fetch("cssprops.json");

  
        if (!response.ok) {
            throw new Error("The JSON file could not be found.");
        }

        cssProperties = await response.json();

        if (!Array.isArray(cssProperties)) {
            throw new Error("The JSON data must be a list of records.");
        }
        displayProperties(cssProperties);

    }

    catch (error) {

        cardsContainer.innerHTML = "";

        resultCount.textContent = "Unable to load records.";

        errorArea.innerHTML =
            '<p class="error-message">Error loading cssprops.json. Please check that the file is in the same folder and run the page using VS Code Live Server. Details: ' +
            error.message +
            "</p>";
    }
}

function displayProperties(propertyList) {
    cardsContainer.innerHTML = "";
    if (propertyList.length === 0) {

        cardsContainer.innerHTML =
            '<p class="empty-message">No records found. Try another search.</p>';

        resultCount.textContent = "0 properties found";

        return;
    }

    resultCount.textContent =
        propertyList.length + " properties found";

    
    propertyList.forEach(function (item) {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "property-card";

        card.dataset.property = item.property;
        card.innerHTML = `
            <div class="card-top">

                <span class="property-name">
                    ${escapeHTML(item.property)}
                </span>

                <span class="group-label">
                    ${escapeHTML(item.group)}
                </span>

            </div>

            <p>
                ${escapeHTML(item.explanation)}
            </p>

            <span class="code-example">
                ${escapeHTML(item.example)}
            </span>
        `;
        card.addEventListener("click", function () {

            showExample(item);

            selectCard(card);

        });
        card.addEventListener("dblclick", function () {

            showExample(item);

            selectCard(card);

            applyExample(item);

        });

        cardsContainer.appendChild(card);

    });
}
function showExample(item) {

    exampleOutput.textContent = item.example;

}
function selectCard(selectedCard) {

    const allCards =
        document.querySelectorAll(".property-card");

    allCards.forEach(function (card) {

        card.classList.remove("selected");

    });

    selectedCard.classList.add("selected");

}

function applyExample(item) {

    const colonPosition = item.example.indexOf(":");
    if (colonPosition === -1) {

        alert("This example is not written in the correct CSS format.");

        return;
    }
    const propertyName =
        item.example.substring(0, colonPosition).trim();

    const propertyValue =
        item.example.substring(colonPosition + 1)
        .replace(/;$/, "")
        .trim();
    if (
        !propertyName ||
        !propertyValue ||
        !CSS.supports(propertyName, propertyValue)
    ) {

        alert("Invalid CSS example. Please check the property and value in the JSON file.");

        return;
    }
    previewBox.style.setProperty(
        propertyName,
        propertyValue
    );
    document.getElementById("previewText").textContent =
        "This is your live preview! The selected CSS property is: " +
        item.property;

}
function searchProperties() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const matchingProperties = cssProperties.filter(
        function (item) {

            return (
                item.property.toLowerCase().includes(searchText) ||
                item.group.toLowerCase().includes(searchText)
            );

        }
    );
    sortProperties(matchingProperties);

}
function sortProperties(propertyList) {

    const sortValue = sortSelect.value;
    const sortedList = [...propertyList];

    if (sortValue === "property") {

        sortedList.sort(function (a, b) {

            return a.property.localeCompare(b.property);

        });

    }
    else if (sortValue === "group") {

        sortedList.sort(function (a, b) {

            const groupResult =
                a.group.localeCompare(b.group);
            if (groupResult === 0) {

                return a.property.localeCompare(b.property);

            }

            return groupResult;

        });

    }

    displayProperties(sortedList);

}
function resetPreview() {

    previewBox.removeAttribute("style");

    document.getElementById("previewText").textContent =
        "Your CSS preview will appear here.";

}
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        };

        return characters[character];

    });

}
searchInput.addEventListener("input", searchProperties);
sortSelect.addEventListener("change", searchProperties);
resetButton.addEventListener("click", resetPreview);
loadProperties();
