const audiusCatalog = {
    trackPage(permalink) {
        if (typeof permalink !== "string" || !/^\/[\w.-]+\/[\w.-]+$/.test(permalink)) return null;
        return new URL(permalink, "https://audius.co").href;
    },

    async search(query, limit = 20, signal = AbortSignal.timeout(10000)) {
        const url = new URL("https://api.audius.co/v1/tracks/search");
        url.search = new URLSearchParams({ query, limit: String(limit) });
        const response = await fetch(url, { signal });
        if (!response.ok) {
            const error = new Error(`Audius 搜索失败（${response.status}）`);
            error.status = response.status;
            throw error;
        }

        const { data } = await response.json();
        if (!Array.isArray(data)) throw new Error("Audius 搜索结果格式错误");
        return data.filter(track => typeof track?.title === "string" && audiusCatalog.trackPage(track.permalink));
    },
};
