/*
  Qué datos lleva cada archivo de texto de esta carpeta.
  Si falta uno obligatorio, la web no se genera y el error dice en qué archivo está.
*/
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const textoObligatorio = (dato: string) =>
  z.string({ error: `Falta «${dato}»` }).trim().min(1, `«${dato}» está vacío`);

const enlace = z.url({ error: "Tiene que ser una dirección completa, con https://" });

const proyectos = defineCollection({
  // los archivos que empiezan por _ no se publican
  loader: glob({ base: "./src/content/proyectos", pattern: "[^_]*.md" }),
  schema: ({ image }) =>
    z.strictObject({
      nombre: textoObligatorio("nombre"),
      frase: textoObligatorio("frase"),
      hecho_con: z
        .array(z.string(), { error: "Falta «hecho_con»: una lista como [Rust, CSS]" })
        .min(1, "«hecho_con» está vacío"),
      destacado: z.boolean({ error: "«destacado» tiene que ser true o false" }).default(false),
      orden: z.number({ error: "«orden» tiene que ser un número" }).default(100),
      codigo: enlace.optional(),
      imagen: image().optional(),
      dato: z.string().optional(),
    }),
});

const sobreMi = defineCollection({
  loader: glob({ base: "./src/content", pattern: "sobre_mi.md" }),
  schema: z.strictObject({
    github: enlace,
    correo: z.email({ error: "El correo no es válido" }).optional(),
    un_poco_mas: z.array(z.object({ titulo: z.string(), texto: z.string() })),
    ahora_mismo: z.array(z.string()),
    estudios: z.array(z.object({ titulo: z.string(), centro: z.string(), estado: z.string() })),
    intereses: z.array(z.object({ titulo: z.string(), texto: z.string() })),
  }),
});

export const collections = { proyectos, sobreMi };
