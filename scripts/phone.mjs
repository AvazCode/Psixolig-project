// Starts the app for Expo Go. Expo may advertise the address of a VPN adapter, which a phone
// cannot reach, so the address of the network that leads to the internet is given instead.
// Another address can be passed by hand: npm run phone -- 192.168.1.5
import { spawn } from 'node:child_process';
import { createSocket } from 'node:dgram';

function findNetworkAddress() {
  return new Promise((resolve, reject) => {
    const socket = createSocket('udp4');
    socket.once('error', reject);
    // Connecting a UDP socket sends nothing; the system only picks the outgoing address.
    socket.connect(53, '1.1.1.1', () => {
      resolve(socket.address().address);
      socket.close();
    });
  });
}

const [givenAddress] = process.argv.slice(2);
const address =
  givenAddress ??
  (await findNetworkAddress().catch(() => {
    console.error("Tarmoq topilmadi. Wi-Fi'ga ulanib, qayta urining.");
    process.exit(1);
  }));

if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(address)) {
  console.error("Manzil noto'g'ri. Masalan: npm run phone -- 192.168.1.5");
  process.exit(1);
}

console.log(`Telefon shu Wi-Fi'da bo'lsin. Expo Go manzili: exp://${address}:8081`);
spawn('npx expo start --port 8081', {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, REACT_NATIVE_PACKAGER_HOSTNAME: address },
}).on('exit', (code) => process.exit(code ?? 0));
