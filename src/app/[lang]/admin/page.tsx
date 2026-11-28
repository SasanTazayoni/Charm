import AdminPanel from "./AdminPanel";
import { getPhotos } from "@/lib/photos";

export default async function AdminPage() {
  return <AdminPanel initialPhotos={await getPhotos()} />;
}
