import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Star, ChevronRight, UtensilsCrossed, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import chowzLogo from '@/assets/chowz-logo.jpeg';
import heroFood from '@/assets/hero-food.jpg';

const menuHighlights = [
  { name: 'Bunny Chow', desc: 'Authentic Durban quarter loaves filled with rich curry — mutton, chicken, or beans', price: 'From R100' },
  { name: 'Biryanis', desc: 'Aromatic basmati rice with mutton on the bone, veg, or soya prawn', price: 'From R100' },
  { name: 'Roti Rolls', desc: 'Soft roti wraps with your choice of curry filling', price: 'From R60' },
  { name: 'Curries', desc: 'Rich and flavourful — mutton, chicken, kebab chutney, beans', price: 'From R85' },
  { name: 'Burgers', desc: 'Mutton, chicken or veg patties — plain or chilli style', price: 'From R65' },
  { name: 'Special Toasties', desc: 'Loaded with curry, cheese & chips — the ultimate combo', price: 'From R60' },
];

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative h-[90vh] min-h-[600px] overflow-hidden">
        <img src={heroFood} alt="Chowz Authentic Durban Experience food spread" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 flex flex-col justify-end pb-16">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.7 }}>
            <div className="flex items-center gap-4 mb-6">
              <img src={chowzLogo} alt="Chowz logo" className="w-20 h-20 rounded-2xl object-cover shadow-2xl border-2 border-primary/30" />
              <div>
                <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tight leading-none">CHOWZ</h1>
                <p className="text-primary font-semibold text-lg mt-1">Authentic Durban Experience</p>
              </div>
            </div>
            <p className="text-muted-foreground text-xl max-w-lg mb-8">
              Bringing the bold flavours of Durban to Johannesburg. Bunny chows, biryanis, curries & more — made fresh, delivered fast.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-14 px-8 text-lg rounded-2xl shadow-lg">
                <Link to="/menu">
                  <UtensilsCrossed className="w-5 h-5 mr-2" />
                  Order Now
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-border text-foreground hover:bg-accent h-14 px-8 text-lg rounded-2xl">
                <Link to="/portal">
                  Chowz Portal
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Taste Durban in Joburg</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Born from a passion for authentic Durban Indian cuisine, Chowz brings the real deal to your doorstep. 
              Every dish is prepared fresh with traditional recipes and the boldest spices.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Flame, title: 'Made Fresh Daily', desc: 'Every curry, bunny chow and biryani prepared from scratch with premium ingredients' },
              { icon: Clock, title: 'Fast Delivery', desc: 'Hot food at your door in 45-60 minutes across Fourways and Rosebank areas' },
              { icon: Star, title: '900+ Reviews', desc: 'Rated 4.2★ with over 900 reviews — the people\'s choice for Durban cuisine in JHB' },
            ].map((item, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5, delay: i * 0.15 }}
                className="bg-card rounded-2xl border border-border p-8 text-center"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Highlights */}
      <section className="py-20 px-4 bg-card/50">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }} className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Our Menu</h2>
            <p className="text-muted-foreground text-lg">From authentic Durban bunny chows to loaded toasties</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuHighlights.map((item, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-card rounded-2xl border border-border p-6 hover:border-primary/30 transition-colors group"
              >
                <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{item.name}</h3>
                <p className="text-muted-foreground text-sm mb-3">{item.desc}</p>
                <p className="text-primary font-bold">{item.price}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-14 px-10 text-lg rounded-2xl">
              <Link to="/menu">View Full Menu & Order</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }} className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Our Locations</h2>
            <p className="text-muted-foreground text-lg">Two kitchens serving Johannesburg</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { name: 'Fourways (Pineslopes)', address: 'Shop 7, The Straight Shopping Centre, Fourways', hours: 'Mon–Sat 10:00–20:00 • Sun 10:00–19:30' },
              { name: 'Rosebank', address: 'Rosebank, Johannesburg', hours: 'Mon–Sat 10:00–20:00 • Sun 10:00–19:30' },
            ].map((loc, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.5, delay: i * 0.15 }}
                className="bg-card rounded-2xl border border-border p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground mb-2">{loc.name}</h3>
                    <p className="text-muted-foreground text-sm mb-2">{loc.address}</p>
                    <p className="text-muted-foreground text-xs flex items-center gap-1"><Clock className="w-3 h-3" /> {loc.hours}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }}>
            <img src={chowzLogo} alt="Chowz" className="w-16 h-16 rounded-2xl object-cover mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">Ready to Experience Durban?</h2>
            <p className="text-muted-foreground text-lg mb-8">Order now and taste the authentic flavours of Durban, delivered straight to your door.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-14 px-8 text-lg rounded-2xl">
                <Link to="/menu">Order Now</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-border text-foreground hover:bg-accent h-14 px-8 text-lg rounded-2xl">
                <Link to="/portal">Staff Portal</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src={chowzLogo} alt="Chowz" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-bold text-foreground">CHOWZ</span>
            <span className="text-muted-foreground text-sm">• Authentic Durban Experience</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/menu" className="hover:text-foreground transition-colors">Menu</Link>
            <Link to="/portal" className="hover:text-foreground transition-colors">Portal</Link>
            <span>© 2026 Chowz</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
