# Try On - AI Virtual Try-On Shopping Platform

A modern, responsive landing page for an AI-powered fashion e-commerce platform that enables users to virtually try clothes before purchasing.

## 🎯 Features

### ✨ Modern Design
- Clean, minimal, and fashion-forward design
- Soft, modern color palette with primary pink/purple theme
- Rounded components and smooth animations
- Modern typography using Poppins and Inter fonts

### 📱 Responsive Layout
- Fully responsive design that works on all devices
- Mobile-optimized hero section and navigation
- Flexible grid layouts that adapt to screen size

### 🎨 Interactive Elements
- Smooth scroll animations using Framer Motion
- Hover effects and micro-interactions
- Floating chatbot for virtual styling assistance
- Scroll-triggered animations for better UX

### 🛍️ Key Sections
1. **Hero Section** - Fullscreen layout with compelling headline and CTAs
2. **How It Works** - Three-step process explanation with icons
3. **Featured Collection** - Product showcase with try-on buttons
4. **Try-On Demo** - Interactive demo section
5. **Testimonials** - User reviews and social proof
6. **Why Try On** - Key benefits and features
7. **Email Signup** - Newsletter subscription with gradient background
8. **Footer** - Complete navigation and social links

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd try-on-landing
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## 🛠️ Tech Stack

- **React 18** - Modern React with TypeScript
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library for smooth interactions
- **Lucide React** - Beautiful, customizable icons
- **TypeScript** - Type-safe JavaScript

## 🎨 Design System

### Colors
- **Primary**: Pink/Purple gradient (#ec4899 to #db2777)
- **Neutral**: Gray scale for text and backgrounds
- **Accent**: Yellow for star ratings

### Typography
- **Headings**: Poppins (Bold, Semi-bold)
- **Body**: Inter (Regular, Medium)

### Components
- **Buttons**: Rounded with hover effects and shadows
- **Cards**: White background with subtle shadows
- **Gradients**: Soft gradients for backgrounds and CTAs

## 📱 Mobile Features

- Touch-friendly buttons and interactions
- Optimized spacing for mobile screens
- Responsive images and layouts
- Mobile-first navigation design

## 🔧 Customization

### Adding New Products
Edit the `featuredProducts` array in `src/App.tsx`:

```typescript
const featuredProducts = [
  {
    id: 1,
    name: "Product Name",
    price: "$XX.XX",
    image: "image-url"
  },
  // ... more products
];
```

### Modifying Colors
Update the color palette in `tailwind.config.js`:

```javascript
colors: {
  primary: {
    500: '#your-color',
    // ... other shades
  }
}
```

### Adding Animations
Use Framer Motion components for new animations:

```typescript
<motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8 }}
>
  {/* Your content */}
</motion.div>
```

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Try On** - Revolutionizing online shopping with AI-powered virtual try-on technology. 🛍️✨
