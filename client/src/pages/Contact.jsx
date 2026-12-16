
export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-white">
      <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
      <p className="text-gray-400 mb-6">
        Have any questions? Feel free to contact us.
      </p>

      <a
        href="mailto:your-email@example.com"
        className="bg-pink-600 px-6 py-3 rounded-full hover:bg-pink-700"
      >
        Email Us
      </a>
    </div>
  );
}
