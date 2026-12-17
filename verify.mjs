import assert from "node:assert/strict";

if (!process.argv.includes("--sample")) throw Error("Use --sample only with a fresh test database");
const base = "http://127.0.0.1:" + (process.env.PAWCARE_PORT || "8080") + "/api";
let passed = 0;
async function call(path, status, body, expected = {}) {
  const method = body ? "POST" : "GET";
  const response = await fetch(base + path, {
    method, headers: {"Content-Type":"application/json"}, body: body ? JSON.stringify(body) : undefined
  });
  const result = await response.json();
  assert.equal(response.status, status, path + JSON.stringify(result));
  if (status >= 400) assert.ok(result.error);
  for (const [key, value] of Object.entries(expected)) assert.deepEqual(result[key], value);
  const summary = Array.isArray(result) && !path.endsWith("history")
    ? result.map(s => [s.id, s.petName, s.status]) : result;
  console.log(method, path, body ? JSON.stringify(body) : "", "=>", status, JSON.stringify(summary));
  passed++;
  return result;
}

console.log("## 2. Quản lý đơn\n\n```text");
await call("/health", 200, null, {today:"2026-12-20"});
const all = await call("/stays", 200);
assert.deepEqual(all.map(s => s.id), [1,2,3,4,5,6,7,8,9]);
assert.equal(all[0].checkInDate,"2026-12-25");
assert.ok(all.every(s => s.rescheduleCount === 0));
assert.deepEqual((await call("/stays?petName=%20milo%20", 200)).map(s => s.id), [1]);
await call("/stays?petName=ik&status=CANCELLED", 200, null, {length:1});
await call("/stays?status=INVALID", 400);
const form = {petName:"Bean", ownerName:"An", kennelType:"SMALL", checkInDate:"2026-12-26", nights:2};
for (const patch of [{petName:" "},{ownerName:""},{kennelType:"XL"},{nights:0},{nights:31},{nights:1.5},
  {checkInDate:"2026-02-31"},{checkInDate:"2026-12-19"},{checkInDate:"2026-2-20"}])
  await call("/stays", 400, {...form,...patch});
await call("/stays", 409, form);
await call("/stays", 201, {...form,kennelType:"LARGE"}, {id:10,totalPrice:500000,status:"BOOKED"});
await call("/stays/10/cancel", 200, {}, {status:"CANCELLED"});
for (const id of [10,4,5,999]) await call("/stays/"+id+"/cancel", id===999?404:409, {});
await call("/stays?petName=Bean&status=CANCELLED", 200, null, {length:1});

console.log("```\n\n## 3. Đổi lịch\n\n```text");
const move = (id,newDate,status,expected) => call("/stays/"+id+"/reschedule",status,{newDate},expected);
for (const day of ["2026-12-25","2026-12-19","2026-02-31","26/12/2026"]) await move(1,day,400);
await move(1,"2026-12-26",409);
for (const id of [4,5,999]) await move(id,"2026-12-29",id===999?404:409);
await move(1,"2026-12-21",200,{fee:0});
await move(1,"2026-12-27",200,{fee:60000});
await move(1,"2026-12-28",409);
await call("/stays/1/history",200,null,{length:2});
await move(2,"2026-12-29",200,{fee:90000});
await move(3,"2026-12-26",200,{fee:150000});
await call("/stays/999/history",404);
await call("/stays",201,{...form,checkInDate:"2026-12-21",nights:1},{id:11,totalPrice:200000});
await move(11,"2026-12-20",200,{fee:30000});
const twice = await move(11,"2026-12-28",200,{fee:60000});
assert.equal(twice.stay.totalFee,90000);
assert.equal(twice.history.length,2);

console.log("```\n\n## 4. Thanh toán và báo cáo\n\n```text");
const pay = (id,loyaltyCode,status,expected) => call("/stays/"+id+"/complete",status,{loyaltyCode},expected);
await pay(2,"BAD",400);
await pay(6,"PAW10",400);
await pay(2,"PAW10",200,{discount:60000,finalAmount:630000,status:"COMPLETED"});
await pay(2,"",409);
await pay(4,"",409);
await pay(999,"",404);
await move(2,"2026-12-31",409);
await call("/stays/2/cancel",409,{});
await call("/stays",201,{...form,nights:30,checkInDate:"2026-12-30"},{totalPrice:6000000});
await pay(12,"PAW10",200,{discount:100000,finalAmount:5900000});
await pay(1,undefined,200,{discount:0,finalAmount:460000});
await call("/report?date=2026-12-29",200,null,{completedCount:1,totalPrice:600000,totalFee:90000,discount:60000,finalAmount:630000});
await call("/report?date=2026-12-26",200,null,{small:{used:4,free:0,total:4},large:{used:1,free:3,total:4},completedCount:0});
await call("/report?date=2026-12-15",200,null,{completedCount:1,finalAmount:500000});
for(const query of ["","?date=2026-02-31","?date=2026-2-01"]) await call("/report"+query,400);
console.log(passed, "HTTP checks passed\n```");
