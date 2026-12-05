"use client";
import dynamic from "next/dynamic";
import { UserProfile } from "../Types/types";

<<<<<<< Updated upstream
=======
interface WindowsProps {
  userProfile: UserProfile;
}

>>>>>>> Stashed changes
const DrawerShell = dynamic(
  () => import("../components/drawer/drawerShell"),
  { ssr: false }
);

export default function Windows({ userProfile }: WindowsProps) {
  return (
    <>
      <DrawerShell userProfile={userProfile} />
    </>
  );
}