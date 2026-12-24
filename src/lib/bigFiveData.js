// Die fünf großen Massenaussterben.
//   period: Periode, in der es liegt. Vier davon enden damit, das Devon geht noch rund 13 Mio. Jahre weiter.
//   type 'boundary': liegt genau auf der Grenze zweier Perioden (bei ma)
//   type 'period':   liegt mitten in einer Periode (Kellwasser-Ereignis im Devon; id = Periode)
export const BIG_FIVE_ITEMS = [
  {
    id: 'b_ordovician_silurian',
    period: 'ordovician',
    type: 'boundary',
    number: 1,
    label: '1. Massenaussterben',
    fullName: 'Ordovizisches Massenaussterben',
    ma: 443.8,
  },
  {
    id: 'devonian',
    period: 'devonian',
    type: 'period',
    number: 2,
    label: '2. Massenaussterben',
    fullName: 'Kellwasser-Ereignis (Oberdevon)',
    ma: 372,
  },
  {
    id: 'b_permian_triassic',
    period: 'permian',
    type: 'boundary',
    number: 3,
    label: '3. Massenaussterben',
    fullName: 'Perm-Trias-Massenaussterben',
    ma: 251.9,
  },
  {
    id: 'b_triassic_jurassic',
    period: 'triassic',
    type: 'boundary',
    number: 4,
    label: '4. Massenaussterben',
    fullName: 'Trias-Jura-Massenaussterben',
    ma: 201.4,
  },
  {
    id: 'b_cretaceous_paleogene',
    period: 'cretaceous',
    type: 'boundary',
    number: 5,
    label: '5. Massenaussterben',
    fullName: 'Kreide-Paläogen-Massenaussterben (K-Pg)',
    ma: 66,
  },
];
