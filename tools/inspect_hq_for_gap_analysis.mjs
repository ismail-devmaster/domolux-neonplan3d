import { HomeAssistantWebSocketClient } from './domolux_bridge/src/ha-client.js';

async function main() {
  const ha = new HomeAssistantWebSocketClient();
  await ha.connect();

  console.log('=== 1. VERIFYING TARGET PLAN p26e3877b1c ===');
  const hq = await ha.getBuilding('p26e3877b1c');
  console.log('Plan ID: p26e3877b1c');
  console.log('Revision:', hq.revision);
  console.log('Floor Count:', hq.building.floors.length);
  let totalFurn = 0;
  for (let idx = 0; idx < hq.building.floors.length; idx++) {
    const f = hq.building.floors[idx];
    totalFurn += (f.furniture ? f.furniture.length : 0);
    console.log(`[Floor ${idx}] ID: ${f.id} | Name: "${f.name}" | Elev: ${f.elevation}m | Height: ${f.height}m | Rooms: ${f.rooms?.length || 0} | Furniture: ${f.furniture?.length || 0}`);
  }
  console.log('Total Furniture Items in Building:', totalFurn);

  console.log('\n=== 2. VERIFYING IMMUTABLE SOURCE main ===');
  const mainPlan = await ha.getBuilding('main');
  console.log('main Revision:', mainPlan.revision);
  const mFloor = mainPlan.building.floors[0];
  console.log(`main Floor 0 Rooms: ${mFloor.rooms?.length || 0}, Furniture: ${mFloor.furniture?.length || 0}, Openings: ${mFloor.openings?.length || 0}`);

  ha.close();
}

main().catch(err => {
  console.error('Inspection failed:', err);
  process.exit(1);
});
