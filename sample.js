const axios  = require("axios");
const api_intergrator = async function(){
    const url="https://jsonplaceholder.typicode.com/posts";
    try{
        const data = {
            title: 'foo',
        }
        const response = await axios.get(url);
        console.log("API Response:", response.data);
    }
    catch(e){
        console.error("API Error:", e.message);
    }
};
api_intergrator();
