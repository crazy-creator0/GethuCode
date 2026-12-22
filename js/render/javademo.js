/** Chapter demos for the Java track: one small real program per chapter, played line by line. */
export const JAVA_DEMOS = {
  1: {
    lang: 'java',
    title: 'Selvi works out a parcel bill',
    watch: ['Each box gets a type, a name and a value', 'The method fare runs, then hands its answer back', 'When kg changes, the bill must be worked out again'],
    code: [
      'static int fare(int kg) {',
      '    return 30 + kg * 12;',
      '}',
      '',
      'String name = "Anbu";',
      'int kg = 3;',
      'int bill = fare(kg);',
      'System.out.println(name + " pays Rs " + bill);',
      'kg = 5;',
      'bill = fare(kg);',
      'System.out.println("Now Rs " + bill);'
    ]
  },
  2: {
    lang: 'java',
    title: 'Selvi checks every parcel',
    watch: ['The loop takes one weight at a time', 'Only one branch of if / else if / else runs', 'heavy grows only when the question says yes'],
    code: [
      'int[] weights = {4, 28, 12};',
      'int heavy = 0;',
      'for (int kg : weights) {',
      '    if (kg > 25) {',
      '        heavy++;',
      '        System.out.println(kg + " kg: two helpers");',
      '    } else if (kg > 10) {',
      '        System.out.println(kg + " kg: use the cart");',
      '    } else {',
      '        System.out.println(kg + " kg: easy");',
      '    }',
      '}',
      'System.out.println("Heavy parcels: " + heavy);'
    ]
  },
  3: {
    lang: 'java',
    title: 'Selvi counts parcels per city',
    watch: ['The list holds the cities in order', 'The map starts empty and gets one entry per city', 'Salem comes twice, so its count goes up to 2'],
    code: [
      'List<String> cities = List.of("Salem", "Erode", "Salem");',
      'Map<String, Integer> counts = new TreeMap<>();',
      'for (String city : cities) {',
      '    int old = counts.getOrDefault(city, 0);',
      '    counts.put(city, old + 1);',
      '}',
      'System.out.println(counts);'
    ]
  },
  4: {
    lang: 'java',
    title: 'Parcels ride the conveyor belt',
    watch: ['The belt starts only when toList asks for a result', 'Each city goes all the way before the next one starts', 'ooty is taken off by the filter'],
    code: [
      'static boolean fits(String city) {',
      '    return city.length() == 5;',
      '}',
      '',
      'static String label(String city) {',
      '    return city.toUpperCase();',
      '}',
      '',
      'List<String> labels = Stream.of("salem", "ooty", "erode")',
      '    .filter(city -> fits(city))',
      '    .map(city -> label(city))',
      '    .toList();',
      'System.out.println(labels);'
    ]
  }
};
