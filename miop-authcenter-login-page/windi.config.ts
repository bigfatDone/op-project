// https://cn.windicss.org
import { defineConfig} from "windicss/helpers";
import colors from "windicss/colors";
import plugin from 'windicss/plugin'
import typography from "windicss/plugin/typography";

import triangle from "./assets/plugins/triangle";

export default defineConfig({
    darkMode: "class",
    attributify: true,
    extract: {
        include: [
            "./components/**/*.{vue,js}",
            "./composables/**/*.{js,ts}",
            "./pages/**/*.vue",
            "./plugins/**/*.{js,ts}",
            "./app.vue",
        ],
    },
    plugins: [typography(), plugin(triangle({
        triangles: {
            out: {
                color: '#FFF0D6',
                direction: 'right',
                size: [6, 10],
                right: '-4px',
                pseudo: 'after'
            },
            in: {
                color: '#FF771C',
                direction: 'right',
                right: '-6px',
                size: [6 , 10],
                pseudo: 'before'
            }
        },
    }))],
    theme: {
        extend: {
            colors: {
                yellow: {
                    500: '#FF771C',
                    300: 'rgba(250,123,37,0.8)',
                },
                oppein: {
                    DEFAULT: '#FF771C'
                }
            },
            zIndex: {
                "-1": "-1",
            },
            screens: {
                sm: "576px",
                md: "768px",
                lg: "992px",
                xl: "1200px",
                "2xl": "1600px",
            },
            backgroundImage: () => ({
                "qrcode": "url('/qrcode.png')",
                "computer": "url('/computer.png')"
              }),
            typography: {
                DEFAULT: {
                    css: {
                        maxWidth: "65ch",
                        color: "inherit",
                        a: {
                            color: "inherit",
                            opacity: 0.75,
                            fontWeight: "500",
                            textDecoration: "underline",
                            "&:hover": {
                                opacity: 1,
                                color: colors.teal[600],
                            },
                        },
                        b: { color: "inherit" },
                        strong: { color: "inherit" },
                        em: { color: "inherit" },
                        h1: { color: "inherit" },
                        h2: { color: "inherit" },
                        h3: { color: "inherit" },
                        h4: { color: "inherit" },
                        code: { color: "inherit" },
                    },
                },
            },
        },
    },
});
