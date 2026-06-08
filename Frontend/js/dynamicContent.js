const content = document.getElementById("content");
const BASE_URL = "http://localhost:8080/api/v1";

const carLink = document.getElementById("carNav");
const myPagesLink = document.getElementById("accountNav");

let messageTimer; 

function showDynMessage(type, text) {
    const panel = document.getElementById("dynMsgPanel");

    clearTimeout(messageTimer);

    panel.classList.remove("success", "error", "warning", "show");

    panel.textContent = text;
    panel.classList.add(type, "show");

    if (panel.classList.contains("success")) {
        messageTimer = setTimeout(() => {
            panel.classList.remove("show");
        }, 8000);
    }
}


/* ====================================== */
/* === DYNAMISKT INNEHÅLL - UTHYRNING === */
/* ====================================== */

async function fetchCars() {
    try {
        const response = await fetch(`${BASE_URL}/cars`);

        if (!response.ok) {
            throw new Error("Kunde inte hämta bilar");
        }
        return await response.json();
    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }
        return [];
    }
}

async function deleteCar(carId) {
    const basicAuth = localStorage.getItem("basicAuth");

    try {
        const response = await fetch(`${BASE_URL}/cars/${carId}`, {
            method: "DELETE",
            headers: {
                "Authorization": basicAuth
            }
        });

        if (!response.ok) {
            throw new Error("Kunde inte ta bort bil.")
        }

        if (response.status === 204) {
            return true;
        }

        return true;
    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }

        return false;
    }
}

async function createBooking(carId, fromDate, toDate) {
    const basicAuth = localStorage.getItem("basicAuth");

    try {
        const response = await fetch(`${BASE_URL}/bookings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": basicAuth
            },
            body: JSON.stringify({
                carId: parseInt(carId),
                fromDate: fromDate,
                toDate: toDate
            })
        });

        if (response.status === 201) {
            return true;
        } else {
            throw new Error("Något gick fel vid bokningen.");
        }
    } catch (error) {
        console.error("Bokningsfel:", err);
        throw error;
    }
}

async function addCar(nameInput, modelInput, feature1Input, feature2Input, feature3Input, typeInput, priceInput, imageUpload) {
    const basicAuth = localStorage.getItem("basicAuth");

    const formData = new FormData();
    formData.append("name", nameInput.value);
    formData.append("model", modelInput.value);
    formData.append("feature1", feature1Input.value);
    formData.append("feature2", feature2Input.value);
    formData.append("feature3", feature3Input.value);
    formData.append("type", typeInput.value);
    formData.append("price", priceInput.value);
    formData.append("booked", false);

    if (imageUpload.files[0]) {
        formData.append("image", imageUpload.files[0]);
    }

    try {
        const response = await fetch(`${BASE_URL}/cars`, {
            method: "POST",
            headers: {
                "Authorization": basicAuth
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error("Kunde inte lägga till bil.")
        }

        await showCarContent();
        showDynMessage("success", "Bil tillagd!");

    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }
    }
}

async function updateCar(carId, nameInput, modelInput, feature1Input, feature2Input, feature3Input, typeInput, priceInput, imageUpload) {
    const basicAuth = localStorage.getItem("basicAuth");

    try {
        const response = await fetch(`${BASE_URL}/cars/${carId}`, {
            method: "PUT",
            headers: {
                "Authorization": basicAuth,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: nameInput.value,
                model: modelInput.value,
                feature1: feature1Input.value,
                feature2: feature2Input.value,
                feature3: feature3Input.value,
                type: typeInput.value,
                price: priceInput.value
            })
        });

        if (!response.ok) throw new Error("Kunde inte uppdatera bil.");

        await showCarContent();
        showDynMessage("success", "Bil uppdaterad!");

    } catch (error) {
        console.error(error);
        showDynMessage("error", error.message);
    }
}

async function showDeleteCarModal(carId) {
    const modal = document.getElementById("confirmDeleteModal");

    const car = await fetchCarById(carId);

    if (!car) {
        showDynMessage("error", "Kunde inte hämta bil: " + carId);
        return;
    }

    document.getElementById("deleteModalContent").textContent = "Är du helt säker? Detta kan INTE ångras!";

    const confirmBtn = document.getElementById("confirmDeleteBtn");
    confirmBtn.setAttribute("data-car-id", carId);

    modal.classList.remove("hidden");

}

async function showAddCarModal() {
    const modal = document.getElementById("addCarModal");
    const modalTitle = document.querySelector(".car-modal-title");

    modalTitle.textContent = "Lägg till ny bil";

    document.getElementById("nameInput").value = "";
    document.getElementById("modelInput").value = "";
    document.getElementById("feature1Input").value = "";
    document.getElementById("feature2Input").value = "";
    document.getElementById("feature3Input").value = "";
    document.getElementById("typeInput").value = "";
    document.getElementById("priceInput").value = "";
    document.getElementById("imageUpload").value = "";

    const confirmBtn = document.getElementById("confirmAddBtn");
    confirmBtn.innerHTML = "Lägg till bil <i class='bi bi-box-arrow-in-right'></i>";

    confirmBtn.setAttribute("data-action", "add");
    confirmBtn.removeAttribute("data-car-id");

    modal.classList.remove("hidden");

}

async function showUpdateCarModal(car) {
    const modal = document.getElementById("addCarModal");

    const modalTitle = document.querySelector(".car-modal-title");

    modalTitle.textContent = "Uppdatera bil: " + car.name + " " + car.model;

    document.getElementById("nameInput").value = car.name;
    document.getElementById("modelInput").value = car.model;
    document.getElementById("feature1Input").value = car.feature1;
    document.getElementById("feature2Input").value = car.feature2;
    document.getElementById("feature3Input").value = car.feature3;
    document.getElementById("typeInput").value = car.type;
    document.getElementById("priceInput").value = car.price;

    const confirmBtn = document.getElementById("confirmAddBtn");
    confirmBtn.innerHTML = "Uppdatera bil <i class='bi bi-box-arrow-in-right'></i>"

    confirmBtn.setAttribute("data-action", "update");
    confirmBtn.setAttribute("data-car-id", car.id);

    modal.classList.remove("hidden");

}


function createCarCard(car) {
    const imageSrc = car.image ? `data:image/jpeg;base64,${car.image}` : "/Frontend/assets/logos/KoncernLogga.png";

    const isAdmin = localStorage.getItem("isAdmin") === "true";

    if (!isAdmin) {
        return `<div class="car-card ${car.booked ? "booked" : ""}" tabindex="0">
            <div class="car-card-image">
                <img src="${imageSrc}" alt="${car.name} ${car.model}">
                ${car.booked ? `<span class="booked-badge">Bokad</span>` : ""}
            </div>
            <div class="car-card-body">
                <h2>${car.name} ${car.model}</h2>
                <p class="car-type">${car.type}</p>
                <ul class="car-features">
                    <li><i class="bi bi-check"></i>${car.feature1}</li>
                    <li><i class="bi bi-check"></i>${car.feature2}</li>
                    <li><i class="bi bi-check"></i>${car.feature3}</li>
                </ul>
                <div class="car-card-footer">
                    <span class="car-price">${car.price.toLocaleString("sv-SE")} kr/dag</span>
                    <button class="book-btn" data-id="${car.id}" ${car.booked ? "disabled" : ""}>
                        ${car.booked ? "Ej tillgänglig" : "Boka"}
                    </button>
                </div>
            </div>
        </div>
        `;
    } else {
        return `<div class="car-card ${car.booked ? "booked" : ""}" tabindex="0">
            <div class="car-card-image">
                <img src="${imageSrc}" alt="${car.name} ${car.model}">
                ${car.booked ? `<span class="booked-badge">Bokad</span>` : ""}
            </div>
            <div class="car-card-body">
                <div class="car-card-header">
                    <h2>${car.name} ${car.model}</h2>
                    <div class="buttons-container">
                        <button class="functional-button update-car-btn" data-id="${car.id}">
                        Uppdatera
                        </button>
                        
                        <button class="delete-car-btn" data-id="${car.id}"><i class="bi bi-trash3-fill"></i></button>
                    </div>
                  
                </div>
                <p class="car-type">${car.type}</p>
                <ul class="car-features">
                    <li><i class="bi bi-check"></i>${car.feature1}</li>
                    <li><i class="bi bi-check"></i>${car.feature2}</li>
                    <li><i class="bi bi-check"></i>${car.feature3}</li>
                </ul>
                <div class="car-card-footer">
                    <span class="car-price">${car.price.toLocaleString("sv-SE")} kr/dag</span>
                    <button class="book-btn" data-id="${car.id}" ${car.booked ? "disabled" : ""}>
                        ${car.booked ? "Ej tillgänglig" : "Boka"}
                    </button>
                </div>
            </div>
        </div>
        `;
    }
}

function renderCars(cars) {
    const grid = document.getElementById("carGrid");

    if (cars.length === 0) {
        grid.innerHTML = `
            <p class="loading-text">
                Inga bilar hittades.
            </p>
        `;
        return;
    }

    grid.innerHTML = cars.map(createCarCard).join("");
}

let allCars = [];

async function showCarContent() {

    const isAdmin = localStorage.getItem("isAdmin") === "true";

    content.innerHTML = `
        <div class="message-panel" id="dynMsgPanel"></div>
        <div class="cars-header">
            <div class="top-container">
                <h1 id="page-title">BILAR</h2>
                ${isAdmin ? `<button class="functional-button" id="addCarBtn">Lägg till ny bil <i class="bi bi-car-front"></i></button>` : ""}
            </div>

            <select id="sortCars">
                <option value="default">Sortera</option>
                <option value="type">Typ (A-Ö)</option>
                <option value="nameAsc">Namn (A-Ö)</option>
            </select>
        </div>

        <div class="car-grid" id="carGrid">
            <p class="loading-text">Laddar bilar...</p>
            <div class="loader"></div>
        </div>

        <section id="toTop">
            <a href="#">Tillbaka till toppen <i class="bi bi-arrow-up-circle"></i></a>
        </section>
    `;

    allCars = await fetchCars();

    renderCars(allCars);
}

function sortCars(e) {

    const value = e.target.value;

    let sortedCars = [...allCars];

    switch (value) {
        case "type":
            sortedCars.sort((a, b) => a.type.localeCompare(b.type));
            break;
        case "nameAsc":
            sortedCars.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    renderCars(sortedCars);
}

function showBookingModalMessage(type, text) {
    const bookingModalPanel = document.getElementById("bookingMessagePanel");

    bookingModalPanel.classList.remove("success", "error", "show");

    bookingModalPanel.textContent = text;
    bookingModalPanel.classList.add(type, "show");
}



async function bookCar(id) {

    console.log("Boka bil med id:", id);

    const basicAuth = localStorage.getItem("basicAuth");

    if (!basicAuth) {
        showDynMessage("error", "Du måste vara inloggad för att boka en bil.");
        return;
    }

    const bookingModalPanel = document.getElementById("bookingMessagePanel");
    bookingModalPanel.classList.remove("success", "error", "show");
    bookingModalPanel.textContent = "";

    const fromDate = document.getElementById("fromDate");
    const toDate = document.getElementById("toDate");
    fromDate.classList.remove("error");
    toDate.classList.remove("error");

    const confirmBtn = document.getElementById("confirmBookingBtn");
    confirmBtn.setAttribute("data-car-id", id);

    const modal = document.getElementById("bookingModal");

    modal.classList.remove("hidden");
}

showCarContent();

/* ======================================= */
/* === DYNAMISKT INNEHÅLL - MINA SIDOR === */
/* ======================================= */

async function fetchRentalsForLoggedUser() {
    const basicAuth = localStorage.getItem("basicAuth");

    try {
        const response = await fetch(`${BASE_URL}/bookings/me`, {
            headers: {
                "Authorization": basicAuth
            }
        });

        if (response.status === 404) {
             return []; 
        } 

        if (!response.ok) throw new Error("Kunde inte hämta uthyrningar.");

        return await response.json();
    } catch (error) {
        console.error("Fel i fetchRentalsForLoggedUser:", error);
        return [];
    }
}

async function fetchAllRentals() {
    const basicAuth = localStorage.getItem("basicAuth");
    try {
        const response = await fetch(`${BASE_URL}/bookings`, {
            headers: {
                "Authorization": basicAuth
            }
        });

        if (response.status === 404) return []; // inga bokningar
        if (!response.ok) throw new Error("Kunde inte hämta uthyrningar.");

        return await response.json();
    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }

        return [];
    }
}

async function fetchActiveRentals() {
    const basicAuth = localStorage.getItem("basicAuth");
    try {
        const response = await fetch(`${BASE_URL}/bookings/active`, {
            headers: {
                "Authorization": basicAuth
            }
        });

        if (response.status === 404) return [];
        if (!response.ok) throw new Error("Kunde inte hämta aktiva uthyrningar.");

        return await response.json();
    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }

        return [];
    }
}

async function deleteBooking(bookingId) {
    const basicAuth = localStorage.getItem("basicAuth");
    try {
        const response = await fetch(`${BASE_URL}/bookings/${bookingId}`, {
            method: "DELETE",
            headers: {
                "Authorization": basicAuth
            }
        });

        if (!response.ok) {
            throw new Error("Kunde inte ta bort bil.")
        }

        await showMyPagesContent();
        showDynMessage("success", "Bokning med ID: " + bookingId + " borttagen.");

    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }
    }
}

async function fetchCarById(carId) {
    const response = await fetch(`${BASE_URL}/cars/${carId}`, {
        headers: { "Authorization": localStorage.getItem("basicAuth") }
    });
    if (!response.ok) return null;
    return await response.json();
}

async function showBookings(bookings) {

    bookings.sort((a, b) => b.active - a.active);

    if (bookings.length === 0) {
        return `<p>Inga bokningar hittades.</p>`;
    }

    const rows = await Promise.all(bookings.map(async b => {

        const car = await fetchCarById(b.carId);
        const user = await fetchUserById(b.userId);

        return `
                <tr class="rental-row ${!b.active ? 'inactive' : ''}">
                    <td>${b.fromDate}</td>
                    <td>${b.toDate}</td>
                    <td>${car ? `${car.name} ${car.model}` : "Okänd bil"}</td>
                    <td>${b.active ? "Ja" : "Nej"}</td>
                </tr>
        </div>`
    }));

    return `<div class="tables-card">
                <table>
                    <tr>
                        <th>Från (Datum)</th>
                        <th>Till (Datum)</th>
                        <th>Bil</th>
                        <th>Aktiv</th>
                    </tr>
                    ${rows.join("")}
                </table>
            </div>`
        ;
}

async function fetchUserById(userId) {

    const basicAuth = localStorage.getItem("basicAuth");

    const response = await fetch(`${BASE_URL}/users/${userId}`, {
        headers: {
            "Authorization": basicAuth
        }
    });

    if (!response.ok) return null;

    return await response.json();
}

async function fetchAllUsers() {
    const basicAuth = localStorage.getItem("basicAuth");

    const response = await fetch(`${BASE_URL}/users`, {
        headers: {
            "Authorization": basicAuth
        }
    });

    if (!response.ok) return null;

    return await response.json();
}

async function deleteUser(userId) {
    const basicAuth = localStorage.getItem("basicAuth");
    const currentUserId = localStorage.getItem("userId");

    if (userId === currentUserId) {
        showDynMessage("warning", "Du kan inte ta bort ditt eget adminstratörkonto.");
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/users/${userId}`, {
            method: "DELETE",
            headers: {
                "Authorization": basicAuth
            }
        });

        if (!response.ok) {
            throw new Error("Kunde inte ta bort användare.")
        }

        await showMyPagesContent();
        showDynMessage("success", "Användare med ID: " + userId + " borttagen.");

    } catch (error) {
        console.error(error);

        if (error instanceof TypeError) {
            showDynMessage("error", "Kunde inte ansluta till servern.");
        } else {
            showDynMessage("error", error.message);
        }
    }
}

async function fetchBookingById(bookingId) {
    const basicAuth = localStorage.getItem("basicAuth");

    try {
        const response = await fetch(
            `${BASE_URL}/bookings/${bookingId}`, {
            headers: {
                "Authorization": basicAuth
            }
        }
        );

        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            throw new Error("Kunde inte hämta bokningen.");
        }

        return await response.json();

    } catch (error) {
        console.error(error);
        return null;
    }
}

function sortTables(header, columnIndex) {
    const table = header.closest("table");

    const tbody = table.querySelector("tbody") || table;
    const rows = [...table.rows].slice(1);

    const currentDirection = table.dataset.sortDirection === "asc" ? "desc" : "asc";
    table.dataset.sortDirection = currentDirection;

    rows.sort((a, b) => {
        const valueA = a.cells[columnIndex].textContent.trim().toLowerCase();
        const valueB = b.cells[columnIndex].textContent.trim().toLowerCase();

        if (currentDirection === "asc") {
            return valueA.localeCompare(valueB);
        } else {
            return valueB.localeCompare(valueA);
        }
    });

    rows.forEach(row => tbody.appendChild(row));
}

async function showAllUsers(users) {
    if (users.length === 0) {
        return `<p>Inga användare hittades.</p>`;
    }

    const rows = users.map(u => {
        return `
            <tr class="rental-row users">
                <td>${u.id}</td>
                <td>${u.username ? u.username : "-"}</td>
                <td>${u.firstName || ""} ${u.lastName || ""}</td>
                <td>${u.email ? u.email : "-"}</td>
                <td>${u.phone ? u.phone : "-"}</td>

                <td><button class="trashcan delete-user-btn" data-user-id="${u.id}"><i class="bi bi-trash-fill"></i></button></td>
            </tr>
        `;
    });

    return `<div class="tables-card">
                <table>
                    <tr>
                        <th onclick="sortTables(this, 1)">ID</th>
                        <th onclick="sortTables(this, 2)">Användarnamn</th>
                        <th onclick="sortTables(this, 3)">Namn</th>
                        <th onclick="sortTables(this, 4)">Email</th>
                        <th onclick="sortTables(this, 5)">Telefon</th>
                    </tr>
                    ${rows.join("")}
                </table>
            </div>`;
}

async function showUserDetails(user) {

    if (!user) {
        return `<div class="user-card">
                    <p>Kunde inte ladda kontouppgifter (Unauthorized eller Nätverksfel).</p>
                </div>`;
    }

    const userFullName = user.firstName + " " + user.lastName;
    
    return `<div class="user-card">
                <label for="fullName">Förnamn:</label>
                <p id="fullName">${userFullName}</p>
                <label for="email">email:</label>
                <p id="email">${user.email}</p>
                <label for="phoneNum">Telefon nr:</label>
                <p id="phoneNum">${user.phone}</p>
            </div>
            `

    
}

async function showAllBookings(bookings) {

    bookings.sort((a, b) => b.active - a.active);

    if (bookings.length === 0) {
        return `<p>Inga bokningar hittades.</p>`;
    }

    const rows = await Promise.all(bookings.map(async b => {

        const car = await fetchCarById(b.carId);
        const user = await fetchUserById(b.userId);

        return `
                <tr class="rental-row ${!b.active ? 'inactive' : ''}">
                    <td>${b.id}</td>
                    <td>${user ? user.username : "Okänd användare"}</td>
                    <td>${b.fromDate}</td>
                    <td>${b.toDate}</td>
                    <td>${car ? `${car.name} ${car.model}` : "Okänd bil"}</td>
                    <td>${b.active ? "Ja" : "Nej"}</td>
                    <td>${!b.active ? `<button class="trashcan delete-booking-button" data-booking-id="${b.id}"><i class="bi bi-trash-fill"></i></button>` : ''}</td>  
                    
                </tr>`
    }));

    return `<div class="tables-card">
                <table>
                    <tr>
                        <th>Boknings ID</th>
                        <th onclick="sortTables(this, 1)">Användare</th>
                        <th onclick="sortTables(this, 2)">Från</th>
                        <th onclick="sortTables(this, 3)">Till</th>
                        <th onclick="sortTables(this, 4)">Bil</th>
                        <th onclick="sortTables(this, 5)">Aktiv</th>
                    </tr>
                    ${rows.join("")}
                </table>
                
            </div>`
        ;
}

async function showActiveBookings(activeBookings) {
    if (activeBookings.length === 0) {
        return `<p>Inga aktiva bokningar hittades.</p>`
    }

    const rows = await Promise.all(activeBookings.map(async b => {
        const car = await fetchCarById(b.carId);
        const user = await fetchUserById(b.userId);

        return `
                <tr class="rental-row">
                    <td>${b.id}</td>
                    <td>${user ? user.username : "Okänd användare"}</td>
                    <td>${b.fromDate}</td>
                    <td>${b.toDate}</td>
                    <td>${car ? `${car.name} ${car.model}` : "Okänd bil"}</td>
                    <td><button class="functional-button update-booking-btn" data-booking-id="${b.id}">
                            <i class="bi bi-pencil"></i> Uppdatera bokning
                        </button>
                    </td>
                    <td>
                        ${b.active ? `
                           <button class="return-rental-btn" data-booking-id="${b.id}" title="Returnera bokning">
                                <i class="bi bi-x-lg"></i>
                            </button>` : ""}    
                    </td>
                        

                </tr>`
    }));

    return `<div class="tables-card">
                <table>
                    <tr>
                        <th>Boknings ID</th>
                        <th onclick="sortTables(this, 0)">Användare</th>
                        <th onclick="sortTables(this, 1)">Från</th>
                        <th onclick="sortTables(this, 2)">Till</th>
                        <th onclick="sortTables(this, 3)">Bil</th>
                        <th>Uppdatera</th>
                        <th>Returnera</th>

                    </tr>
                    ${rows.join("")}
                </table>
                
            </div>`
        ;
}

async function showBookingDetailsModal(booking) {

    const modal = document.getElementById("searchModal");
    const body = document.getElementById("searchModalBody");

    const car = await fetchCarById(booking.carId);
    const user = await fetchUserById(booking.userId);

    body.innerHTML = `
        <p>
            <span class="rental-details-label">
                Boknings-ID:
            </span>
            ${booking.id}
        </p>
        
        <p>
            <span class="rental-details-label">
                Användare:
            </span>
            ${user ? user.username : "Okänd"}
        </p>
        
        <p>
            <span class="rental-details-label">
                Bil:
            </span>
            ${car ? `${car.name} ${car.model}` : "Okänd bil"}
        </p>

        <p>
            <span class="rental-details-label">
                Från:
            </span>
            ${booking.fromDate}
        </p>
        
        <p>
            <span class="rental-details-label">
                Till:
            </span>
            ${booking.toDate}
        </p>
        
        <p>
            <span class="rental-details-label">
                Aktiv:
            </span>
            ${booking.active ? "Ja" : "Nej"}
        </p>`;

    modal.classList.remove("hidden");

    document.getElementById("closeSearchModalBtn").onclick = () => modal.classList.add("hidden");
    document.getElementById("closeSearchModalBtn2").onclick = () => modal.classList.add("hidden");
}

async function updateBooking(bookingId, booking, fromDate, toDate, modal, msgPanel) {
    const fromDateValue = fromDate.value;
    const toDateValue = toDate.value;

    if (!fromDateValue || !toDateValue) {
        msgPanel.textContent = "Vänligen välj datum.";
        msgPanel.classList.add("error", "show");
        return;
    }

    if (fromDateValue === booking.fromDate && toDateValue === booking.toDate) {
        msgPanel.textContent = "Kunde inte genomföra uppdatering: Inga datum har ändrats från befintlig bokning.";
        msgPanel.classList.add("error", "show");
        return;
    }

    if (fromDateValue > toDateValue) {
        msgPanel.textContent = "Från-datum kan inte vara efter till-datum.";
        msgPanel.classList.add("error", "show");
        return;
    }



    const confirmBtn = document.getElementById("confirmUpdateBookingBtn");
    confirmBtn.disabled = true;

    try {
        const response = await fetch(`${BASE_URL}/bookings/${bookingId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": localStorage.getItem("basicAuth")
            },
            body: JSON.stringify({
                carId: booking.carId,
                userId: booking.userId,
                fromDate: fromDateValue,
                toDate: toDateValue,
                active: booking.active
            })
        });

        if (response.ok) {
            modal.classList.add("hidden");
            await showMyPagesContent();
            showDynMessage("success", "Bokning uppdaterad!");
        } else {
            msgPanel.textContent = "Något gick fel vid uppdateringen.";
            msgPanel.classList.add("error", "show");
        }
    } catch (err) {
        console.error("uppdaterinsfel:", err);
        msgPanel.textContent = "Kunde inte ansluta till servern.";
        msgPanel.classList.add("error", "show");
    } finally {
        confirmBtn.disabled = false;
    }
}

async function showUpdateBookingModal(bookingId) {
    const modal = document.getElementById("updateBookingModal");
    const msgPanel = document.getElementById("updateBookingMessagePanel");

    const booking = await fetchBookingById(bookingId);
    if (!booking) {
        showDynMessage("error", "Kunde inte hämta bokning.");
        return;
    }

    const fromDate = document.getElementById("updateFromDate");
    const toDate = document.getElementById("updateToDate");

    msgPanel.classList.remove("success", "error", "show");
    fromDate.value = booking.fromDate;
    toDate.value = booking.toDate;

    const confirmBtn = document.getElementById("confirmUpdateBookingBtn");
    confirmBtn.setAttribute("data-booking-id", bookingId);
    confirmBtn.setAttribute("data-original-from", booking.fromDate);
    confirmBtn.setAttribute("data-original-to", booking.toDate);
    confirmBtn.setAttribute("data-car-id", booking.carId);
    confirmBtn.setAttribute("data-user-id", booking.userId);
    confirmBtn.setAttribute("data-active", booking.active);

    modal.classList.remove("hidden");


}

function logout() {
    localStorage.clear();
    sessionStorage.clear();

    location.reload();
}

async function updateUser(modal, userId, email, username, password, firstname, lastname, phoneNum) {
    const emailValue = email.value;
    const usernameValue = username.value;
    const passwordValue = password.value;
    const firstnameValue = firstname.value;
    const lastnameValue = lastname.value;
    const phoneNumValue = phoneNum.value;

    const updateBtn = document.getElementById("updateUserBtn");
    updateBtn.disabled = true;

    try {
        const response = await fetch(`${BASE_URL}/users/${userId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": localStorage.getItem("basicAuth")
            },
            body: JSON.stringify({
                firstName: firstnameValue,
                lastName: lastnameValue,
                username: usernameValue,
                phone: phoneNumValue,
                email: emailValue,
                password: passwordValue
            })
        });

        if (response.ok) {

            modal.classList.add("hidden");

            const oldUsername = localStorage.getItem("username");

            if (oldUsername != username.value) {
                logout();
                return;
            }

            if (passwordValue.trim() !== "") {
                const newAuth = "Basic " + btoa(usernameValue + ":" + passwordValue);
                localStorage.setItem("basicAuth", newAuth);
            }

            await showMyPagesContent();
            showDynMessage("success", "Användare uppdaterad!");
        }
    } catch (error) {
        console.error("uppdateringsfel:", error);
    } finally {
        updateBtn.disabled = false;
    }

}

async function showUpdateUserModal(userId) {
    const modal = document.getElementById("updateUserModal");
    const user = await fetchUserById(userId);

    const updateEmailInput = document.getElementById("updateEmailInput");
    const updateUsernameInput = document.getElementById("updateUsernameInput");
    const updatePasswordInput = document.getElementById("updatePasswordInput");
    const updateFirstNameInput = document.getElementById("updateFirstNameInput");
    const updateLastNameInput = document.getElementById("updateLastNameInput");
    const updatePhoneNumInput = document.getElementById("updatePhoneNumInput");

    updateEmailInput.value = user.email ?? "";
    updateUsernameInput.value = user.username ?? "";
    updatePasswordInput.value = "";
    updateFirstNameInput.value = user.firstName ?? "";
    updateLastNameInput.value = user.lastName ?? "";
    updatePhoneNumInput.value = user.phone ?? "";

    modal.classList.remove("hidden");

    const closeBtn = document.getElementById("closeUserModalBtn");

    closeBtn.onclick = () => modal.classList.add("hidden");

    const updateBtn = document.getElementById("updateUserBtn");

    updateBtn.onclick = async function () {
        updateUser(
            modal, userId, updateEmailInput,
            updateUsernameInput, updatePasswordInput,
            updateFirstNameInput, updateLastNameInput,
            updatePhoneNumInput);
    }
}

async function searchBookingById() {
    const searchBar = document.getElementById("bookingId");
    const bookingId = searchBar.value.trim();

    if (!bookingId) {
        showDynMessage("error", "Ange ett boknings-ID.");
        return;
    }

    const booking = await fetchBookingById(bookingId);

    if (!booking) {
        showDynMessage("error", `Ingen bokning hittades med ID ${bookingId}.`);
        return;
    }

    await showBookingDetailsModal(booking);
}


async function confirmReturn(bookingId) {
    const modal = document.getElementById("confirmModal");
    const modalTitle = document.getElementById("confirmModalTitle").textContent =
        "Godkännande av retur";
    const modalContent = document.getElementById("modalContent").textContent =
        "Vill du godkänna retur av bokning?";

    const confirmBtn = document.getElementById("confirmReturnBtn");
    confirmBtn.setAttribute("data-action", "return");
    confirmBtn.setAttribute("data-booking-id", bookingId);

    confirmBtn.removeAttribute("data-user-id");

    modal.classList.remove("hidden");

}

async function showConfirmDeleteModal(bookingId) {

    const modal = document.getElementById("confirmModal");
    const modalTitle = document.getElementById("confirmModalTitle").textContent =
        "Godkännande av borttagning";
    const modalContent = document.getElementById("modalContent").textContent =
        "Vill du godkänna borttagning av bokning? Detta kan inte ångras.";


    const confirmBtn = document.getElementById("confirmReturnBtn");
    confirmBtn.setAttribute("data-action", "delete");
    confirmBtn.setAttribute("data-booking-id", bookingId);

    confirmBtn.removeAttribute("data-user-id");

    modal.classList.remove("hidden");
}

async function showConfirmDeleteUserModal(userId) {

    const user = await fetchUserById(userId);

    const modal = document.getElementById("confirmModal");
    const modalTitle = document.getElementById("confirmModalTitle").textContent =
        "Godkännande av borttagning";
    const modalContent = document.getElementById("modalContent").textContent =
        "Vill du godkänna borttagning av användare " + user.username + "? Detta kan inte ångras.";

    const confirmBtn = document.getElementById("confirmReturnBtn");
    confirmBtn.setAttribute("data-action", "delete");
    confirmBtn.setAttribute("data-user-id", userId);

    confirmBtn.removeAttribute("data-booking-id");

    modal.classList.remove("hidden");
}

async function returnBooking(bookingId) {

    try {

        const response = await fetch(`${BASE_URL}/bookings/return/${bookingId}`, {
            method: "PUT",
            headers: {
                "Authorization": localStorage.getItem("basicAuth")
            }
        }
        );

        if (!response.ok) {
            throw new Error("Kunde inte returnera bokningen.");
        }

        showMyPagesContent();

        showDynMessage("success", "Bokning returnerad!");

    } catch (err) {
        showDynMessage("error", "Något gick fel." + err);
    }
}


async function showMyPagesContent() {
    const username = localStorage.getItem("username");
    const isAdmin = localStorage.getItem("isAdmin") === "true";

    content.innerHTML = `
        <h1 id="page-title">Mina sidor</h2>
        <div class="loading-container">
            <p class="loading-text">Laddar mina sidor...</p>
            <div class="loader"></div>
        </div>
    `;

    if (!username) {
        content.innerHTML = `
                <h2 id="page-title">Mina sidor</h2>
                <p>Vänligen logga in för att visa mina sidor.</p>
                `;
        return;
    }

    const bookings = await fetchRentalsForLoggedUser();

    if (!isAdmin) {
        const user = await fetchUserById(localStorage.getItem("userId"));
        content.innerHTML = `<div class="message-panel" id="dynMsgPanel"></div>
                        <h1 id="page-title">Mina sidor</h1>
                        <div class="top-row">
                            <div class="user-info-container">
                                <span class="username">
                                    <i class="bi bi-person-circle"></i>
                                    <p>${username}</p>
                                </span>
                                <button class="functional-button" id="updateUserButton">
                                    <i class="bi bi-pencil"></i> Uppdatera användare
                                </button>
                            </div>
                        </div>
                        <h2>Ditt konto</h2>
                                <div class="user-details">
                                    ${await showUserDetails(user)}
                                </div>
                        <section class="person-details-container">
                            <h3>Totala bokningar: ${bookings.length}</h3>
                            <div class="bookings">
                                ${await showBookings(bookings)}
                            </div>
                        </section>`
            ;
        document.getElementById("updateUserButton").addEventListener("click", () => {
            showUpdateUserModal(localStorage.getItem("userId"));
        });

    } else {
        const allBookings = await fetchAllRentals();
        const activeBookings = await fetchActiveRentals();
        const allUsers = await fetchAllUsers();

        const user = await fetchUserById(localStorage.getItem("userId"));

        content.innerHTML = `<div class="message-panel" id="dynMsgPanel"></div>
                        <h1 id="page-title">Mina sidor</h1>
                        <div class="top-row">
                            <div class="user-info-container">
                                <span class="username">
                                <i class="bi bi-person-circle"></i>
                                <p>${username}</p>
                            </span>
                                <button class="functional-button" id="updateUserButton">
                                    <i class="bi bi-pencil"></i> Uppdatera användare
                                </button>
                            </div>
                        </div>
                        
                        <div class="admin-tabs">
                            <button class="tab-btn active" id="tabBookingsBtn"><i class="bi bi-journal"></i> Bokningsöversikt</button>
                            <button class="tab-btn" id="tabUsersBtn"><i class="bi bi-people-fill"></i> Användaröversikt</button>
                        </div>

                        <div id="tabBookingsContent" class="tab-content">
                            <div class="search-section">
                                <label for="bookingId">Boknings ID:</label>
                                <input type="text" id="bookingId" name="bookingId">
                                <button 
                                    class="functional-button search" 
                                    id="searchButton"><i class="bi bi-search"></i> Sök</button>
                            </div>

                            <section class="person-details-container">
                                <h3>Aktiva bokningar: ${activeBookings.length}</p>
                                <div class="bookings">
                                    ${await showActiveBookings(activeBookings)}
                                </div>
                                <h3>Totala bokningar: ${allBookings.length}</h3>
                                <div class="bookings">
                                    ${await showAllBookings(allBookings)}
                                </div>
                            </section>
                        </div>

                        <div id="tabUsersContent" class="tab-content hidden">
                            <section class="person-details-container">
                                <h2>Ditt konto</h2>
                                <div class="user-details">
                                    ${await showUserDetails(user)}
                                </div>
                                <h2>Hantera användare</h2>
                                <div class="users">
                                    ${await showAllUsers(allUsers)}
                                </div>
                                </section>
                        </div>
                    
                        `;
    }
}

/* ================== */
/* ==== LYSSNARE ==== */
/* ================== */

carLink.addEventListener("click", function () {
    showCarContent();
    document.querySelectorAll(".nav-links").forEach(l => l.classList.remove("active"));
    carLink.classList.add("active");
});

myPagesLink.addEventListener("click", function () {
    showMyPagesContent();
    document.querySelectorAll(".nav-links").forEach(l => l.classList.remove("active"));
    myPagesLink.classList.add("active");
});


content.addEventListener("click", (e) => {

    /* ====================== */
    /* ===== UTHYRNING ====== */
    /* ====================== */
    if (e.target.closest("#addCarBtn")) {
        showAddCarModal();
    }

    const updateCarBtn = e.target.closest(".update-car-btn");
    if (updateCarBtn) {
        const carId = parseInt(updateCarBtn.getAttribute("data-id"));
        const carToUpdate = allCars.find(c => c.id === carId);

        if (carToUpdate) {
            showUpdateCarModal(carToUpdate);
        }
    }

    const deleteCarBtn = e.target.closest(".delete-car-btn");
    if (deleteCarBtn) {
        const carId = parseInt(deleteCarBtn.getAttribute("data-id"));
        showDeleteCarModal(carId);
    }

    const bookCarBtn = e.target.closest(".book-btn");

    if (bookCarBtn && !bookCarBtn.disabled) {
        const carId = parseInt(bookCarBtn.getAttribute("data-id"));
        bookCar(carId);
    }

    /* ======================= */
    /* ===== MINA SIDOR ====== */
    /* ======================= */

    if (e.target.closest("#tabBookingsBtn")) {
        document.getElementById("tabBookingsBtn").classList.add("active");
        document.getElementById("tabUsersBtn").classList.remove("active");
        document.getElementById("tabBookingsContent").classList.remove("hidden");
        document.getElementById("tabUsersContent").classList.add("hidden");
    }

    if (e.target.closest("#tabUsersBtn")) {
        document.getElementById("tabUsersBtn").classList.add("active");
        document.getElementById("tabBookingsBtn").classList.remove("active");
        document.getElementById("tabUsersContent").classList.remove("hidden");
        document.getElementById("tabBookingsContent").classList.add("hidden");
    }

    if (e.target.closest("#searchButton")) {
        searchBookingById();
    }

    if (e.target.closest("#updateUserButton")) {
        showUpdateUserModal(localStorage.getItem("userId"));
    }

    const deleteBookingBtn = e.target.closest(".delete-booking-button");
    if (deleteBookingBtn) {
        const bookingId = deleteBookingBtn.getAttribute("data-booking-id");
        showConfirmDeleteModal(bookingId);
    }

    const updateBookingBtn = e.target.closest(".update-booking-btn");
    if (updateBookingBtn) {
        const bookingId = updateBookingBtn.getAttribute("data-booking-id");
        showUpdateBookingModal(bookingId);
    }

    const returnRentalBtn = e.target.closest(".return-rental-btn");
    if (returnRentalBtn) {
        const bookingId = returnRentalBtn.getAttribute("data-booking-id");
        confirmReturn(bookingId);
    }

    const deleteUserBtn = e.target.closest(".delete-user-btn");
    if (deleteUserBtn) {
        const userId = deleteUserBtn.getAttribute("data-user-id");
        showConfirmDeleteUserModal(userId);
    }
});

content.addEventListener("change", (e) => {

    // Sortera bilar
    if (e.target.id === "sortCars") {
        sortCars(e);
    }
});

// MODALER

document.addEventListener("click", async (e) => {

    /* ============================== */
    /* === LÄGG TILL / UPPDATERA BIL === */
    /* ============================== */
    if (e.target.closest("#cancelAddBtn")) {
        document.getElementById("addCarModal").classList.add("hidden");
    }

    const confirmAddBtn = e.target.closest("#confirmAddBtn");
    if (confirmAddBtn) {
        const action = confirmAddBtn.getAttribute("data-action");

        const nameInput = document.getElementById("nameInput");
        const modelInput = document.getElementById("modelInput");
        const feature1Input = document.getElementById("feature1Input");
        const feature2Input = document.getElementById("feature2Input");
        const feature3Input = document.getElementById("feature3Input");
        const typeInput = document.getElementById("typeInput");
        const priceInput = document.getElementById("priceInput");
        const imageUpload = document.getElementById("imageUpload");

        if (action === "update") {
            const carId = confirmAddBtn.getAttribute("data-car-id");
            await updateCar(carId, nameInput, modelInput, feature1Input, feature2Input, feature3Input, typeInput, priceInput, imageUpload);
        } else if (action === "add") {
            await addCar(nameInput, modelInput, feature1Input, feature2Input, feature3Input, typeInput, priceInput, imageUpload);
        }

        document.getElementById("addCarModal").classList.add("hidden");
    }

    /* ========================= */
    /* === TA BORT BIL MODAL === */
    /* ========================= */

    if (e.target.closest("#cancelDeleteBtn") || e.target.closest("#cancelDeleteBtn2")) {
        document.getElementById("confirmDeleteModal").classList.add("hidden");
    }

    const confirmDeleteBtn = e.target.closest("#confirmDeleteBtn");
    if (confirmDeleteBtn) {
        const carId = confirmDeleteBtn.getAttribute("data-car-id");

        const success = await deleteCar(carId);

        if (success) {
            document.getElementById("confirmDeleteModal").classList.add("hidden");
            await showCarContent();
            showDynMessage("success", "Bilen togs bort!");
        }
    }

    /* ====================== */
    /* === BOKA BIL MODAL === */
    /* ====================== */

    if (e.target.closest("#cancelBookingBtn")) {
        document.getElementById("bookingModal").classList.add("hidden");
    }

    const confirmBookingBtn = e.target.closest("#confirmBookingBtn");

    if (confirmBookingBtn) {
        const carId = confirmBookingBtn.getAttribute("data-car-id");

        const fromDate = document.getElementById("fromDate");
        const toDate = document.getElementById("toDate");
        const fromDateValue = fromDate.value;
        const toDateValue = toDate.value;
        const basicAuth = localStorage.getItem("basicAuth");

        if (!fromDateValue || !toDateValue) {
            showBookingModalMessage("error", "Vänligen välj ett datum.");
            fromDate.classList.add("error");
            toDate.classList.add("error");
            return;
        }

        confirmBookingBtn.disabled = true;

        try {

            const success = await createBooking(carId, fromDateValue, toDateValue);

            if (success) {
                document.getElementById("bookingModal").classList.add("hidden");
                await showCarContent();
                showDynMessage("success", "Bokning skapad!");
            }
        } catch (error) {
            showDynMessage("error", "Kunde inte skapa bokning.");
        } finally {
            confirmBookingBtn.disabled = false;
        }
    }

    /* =============================== */
    /* === UPPDATERA BOKNING MODAL === */
    /* =============================== */

    if (e.target.closest("#cancelUpdateBookingBtn") || e.target.closest("#closeUpdateModalBtn")) {
        document.getElementById("updateBookingModal").classList.add("hidden");
    }

    const confirmUpdateBookingBtn = e.target.closest("#confirmUpdateBookingBtn");
    if (confirmUpdateBookingBtn) {
        const bookingId = confirmUpdateBookingBtn.getAttribute("data-booking-id");
        const originalFrom = confirmUpdateBookingBtn.getAttribute("data-original-from");
        const originalTo = confirmUpdateBookingBtn.getAttribute("data-original-to");

        const fromDate = document.getElementById("updateFromDate");
        const toDate = document.getElementById("updateToDate");
        const msgPanel = document.getElementById("updateBookingMessagePanel");

        const booking = {
            carId: confirmUpdateBookingBtn.getAttribute("data-car-id"),
            userId: confirmUpdateBookingBtn.getAttribute("data-user-id"),
            active: confirmUpdateBookingBtn.getAttribute("data-active") === "true",
            fromDate: originalFrom,
            toDate: originalTo
        };

        const modal = document.getElementById("updateBookingModal");


        await updateBooking(bookingId, booking, fromDate, toDate, modal, msgPanel);
    }

    /* =================================== */
    /* === RETURNERA / TA BORT BOKNING === */
    /* =================================== */

    if (e.target.closest("#cancelReturnBtn") || e.target.closest("#cancelRentalReturnBtn")) {
        document.getElementById("confirmModal").classList.add("hidden");
    }

    const confirmReturnBtn = e.target.closest("#confirmReturnBtn");

    if (confirmReturnBtn) {
        const action = confirmReturnBtn.getAttribute("data-action");
        const bookingId = confirmReturnBtn.getAttribute("data-booking-id");
        const userId = confirmReturnBtn.getAttribute("data-user-id");


        document.getElementById("confirmModal").classList.add("hidden");

        if (action === "return") {
            await returnBooking(bookingId);
        } else if (action === "delete") {

            if (userId) {
                await deleteUser(userId);
            } else if (bookingId) {
                await deleteBooking(bookingId);
            }
        }
    }
});


