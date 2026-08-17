const API_KEY = "rc_live_4400a8d23a4040cf85ca681c344cd768";

class CountryFacts {
  constructor() {
    this.out = document.querySelector("#facts");
    this.form = document.querySelector("#search-form");
    this.input = document.querySelector("#country-input");

    this.init();
  }

  init() {
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = this.input.value.trim();
      if (query) this.fetchCountry(query);
    });
    
    this.fetchCountry("Ethiopia");
  }

  showLoading() {
    this.out.innerHTML = `<div class="loading">Loading...</div>`;
  }

  showError(message) {
    this.out.innerHTML = `<p class="error">${message}</p>`;
  }

  renderFact(container, labelText, valueText) {
    const row = document.createElement("div");
    row.className = "fact-row";
    row.innerHTML = `
      <span class="fact-label">${labelText}</span>
      <span class="fact-value">${valueText || "N/A"}</span>
    `;
    container.appendChild(row);
  }

  async fetchCountry(name) {
    this.showLoading();

    try {
      const response = await fetch(
        `https://api.restcountries.com/countries/v5?q=${encodeURIComponent(name)}&pretty=1`,
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 404 ? "Country not found." : `Error: ${response.status} ${response.statusText}`
        );
      }

      const payload = await response.json();
      
      console.log("REST Countries v5 Response:", payload);
      
      let country = payload;
      if (payload.data && Array.isArray(payload.data)) country = payload.data[0];
      else if (payload.data?.objects && Array.isArray(payload.data.objects)) country = payload.data.objects[0];
      else if (payload.data && typeof payload.data === "object") country = payload.data;
      else if (Array.isArray(payload)) country = payload[0];

      if (!country) {
        throw new Error("No country details found.");
      }
      
      const commonName =
        country.names?.common ||
        country.name?.common ||
        country.country_name ||
        country.common_name ||
        (typeof country.name === "string" ? country.name : null) ||
        name;
      
      let capital = "N/A";
      const capData = country.capitals || country.capital;
      if (Array.isArray(capData) && capData.length > 0) {
        capital = typeof capData[0] === "object" ? capData[0].name || capData[0].capital : capData[0];
      } else if (typeof capData === "string") {
        capital = capData;
      }
      
      const popRaw =
        country.population ??
        country.demographics?.population ??
        country.demography?.population;
      const population = popRaw !== undefined && popRaw !== null ? Number(popRaw).toLocaleString() : "N/A";

      
      const region =
        country.geography?.region ||
        country.region ||
        country.continent ||
        "N/A";
      
      let currencies = "N/A";
      const currData = country.currencies || country.currency;
      if (Array.isArray(currData)) {
        currencies = currData
          .map((c) => (typeof c === "object" ? `${c.name || c.code} (${c.symbol || c.code || ""})` : c))
          .join(", ");
      } else if (currData && typeof currData === "object") {
        currencies = Object.values(currData)
          .map((c) => (typeof c === "object" ? (c.symbol ? `${c.name} (${c.symbol})` : c.name || c.code) : c))
          .join(", ");
      } else if (typeof currData === "string") {
        currencies = currData;
      }

      
      const flagSrc =
        country.flag?.url_svg ||
        country.flag?.url_png ||
        country.flags?.svg ||
        country.flags?.png ||
        (typeof country.flag === "string" && country.flag.startsWith("http") ? country.flag : null);

      
      this.out.innerHTML = "";
      const card = document.createElement("div");
      card.className = "card";

      if (flagSrc) {
        const flag = document.createElement("img");
        flag.src = flagSrc;
        flag.alt = `Flag of ${commonName}`;
        flag.className = "flag-img";
        card.appendChild(flag);
      }

      this.renderFact(card, "Common Name", commonName);
      this.renderFact(card, "Capital", capital);
      this.renderFact(card, "Population", population);
      this.renderFact(card, "Region", region);
      this.renderFact(card, "Currencies", currencies);

      this.out.appendChild(card);
    } catch (err) {
      this.showError(err.message);
    }
  }
}

new CountryFacts();