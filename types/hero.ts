export type Hero = {
  id: number;
  title: string;
  description_part_one: string;
  description_part_two: string;
  created_at?: string;
  updated_at?: string;
};

export type HeroPayload = Pick<
  Hero,
  'title' | 'description_part_one' | 'description_part_two'
>;

export type HeroesResponse = {
  status: number | string;
  message: string | null;
  data: Hero[];
};

export type HeroMutationResponse = {
  status: number | string;
  message: string | null;
  data: Hero | Record<string, unknown>;
};
