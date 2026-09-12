import { DeviceFormModal } from "./DeviceFormModal";
import type { PlantUnit } from "@/data/plant";

interface AddDeviceModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (unit: PlantUnit) => void;
}

/** @deprecated Use DeviceFormModal. Kept so older plant-flow callers still compile. */
export function AddDeviceModal({ open, onClose, onAdd }: AddDeviceModalProps) {
  return <DeviceFormModal open={open} onClose={onClose} onSave={onAdd} />;
}
