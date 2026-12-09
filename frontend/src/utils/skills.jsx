import { HardHat, BrickWall, PaintRoller, Wrench, Zap, Hammer, Flame, Truck, Shovel, Users } from "lucide-react";

export const SKILLS = [
  { key: "mason", Icon: BrickWall },
  { key: "painter", Icon: PaintRoller },
  { key: "plumber", Icon: Wrench },
  { key: "electrician", Icon: Zap },
  { key: "carpenter", Icon: Hammer },
  { key: "welder", Icon: Flame },
  { key: "helper", Icon: Users },
  { key: "driver", Icon: Truck },
  { key: "labour", Icon: Shovel },
];

export function SkillIcon({ skill, ...props }) {
  const Icon = SKILLS.find((s) => s.key === skill)?.Icon || HardHat;
  return <Icon {...props} />;
}
