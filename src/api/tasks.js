import http from "./http";

export async function fetchSeedData() {
  const response = await http.get("mock/seed.json");
  const { meta, profile, projects, tasks } = response.data;

  if (!Array.isArray(projects) || !Array.isArray(tasks)) {
    throw new Error("seed.json 数据结构不正确");
  }

  return { meta, profile, projects, tasks };
}
