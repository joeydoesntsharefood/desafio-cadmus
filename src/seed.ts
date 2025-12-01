import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

const FRUTAS = [
  "Maçã",
  "Banana",
  "Laranja",
  "Abacaxi",
  "Manga",
  "Uva",
  "Melancia",
  "Mamão",
  "Pêssego",
  "Limão",
  "Morango",
  "Kiwi",
  "Ameixa",
  "Jabuticaba",
  "Pitaya"
];

const CORES = [
  "Vermelho",
  "Azul",
  "Amarelo",
  "Verde",
  "Laranja",
  "Roxo",
  "Rosa",
  "Preto",
  "Branco",
  "Cinza",
  "Marrom",
  "Turquesa",
  "Bege",
  "Violeta",
  "Prata"
];

function shuffle(arr: string[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


function randomBrazilCoord() {
  const lat = Math.random() * (5.3 + 33.7) - 33.7;
  const lng = Math.random() * (-34.8 + 74.0) - 74.0;
  return { lat, lng };
}

export const seedFruits = async () => {
  console.log('🌱 Iniciando seed de frutas...')
  
  for (let i = 0; i < 10000; i++) {
    const fruit = shuffle([...FRUTAS])[0];
    const color = shuffle([...CORES])[0];
    const price = Math.floor(Math.random() * 100) + 1;
    
    await prisma.fruit.create({
      data: {
        name: fruit,
        color: color,
        price: price,
      },
    });
    
    if ((i + 1) % 1000 === 0) {
      console.log(`  ✓ ${i + 1} frutas criadas`)
    }
  }
  
  console.log('✅ Seed finalizado! 10.000 frutas criadas.')
}

// seedFruits()
//   .catch((e) => {
//     console.error('❌ Erro no seed:', e)
//     process.exit(1)
//   })
//   .finally(async () => {
//     await prisma.$disconnect()
//   })

// export const seedCords = async () => {
//   console.log('🌱 Iniciando seed de cordenadas...')
  
//   for (let i = 0; i < 1000; i++) {
//     const cord = randomBrazilCoord()
//     const fruit = shuffle(FRUTAS)[0]
//     const color = shuffle(CORES)[0]

//     await prisma.cord.create({
//       data: {
//         fruitName: fruit,
//         color: color,
//         quantity: Math.floor(Math.random() * 100) + 1,
//         unitPrice: Math.floor(Math.random() * 100) + 1,
//         total: Math.floor(Math.random() * 100) + 1,
//         lat: cord.lat,
//         lng: cord.lng,
//       },
//     });
//   }
// }

// seedCords()
//   .catch((e) => {
//     console.error('❌ Erro no seed:', e)
//     process.exit(1)
//   })
//   .finally(async () => {
//     await prisma.$disconnect()
//   })


export const seedUser = async () => {
  const password = await bcrypt.hash('123456', 10)

  await prisma.user.create({
    data: {
      email: 'admin@admin.com',
      password: password,
      name: 'Admin'
    }
  })
}

seedUser()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })